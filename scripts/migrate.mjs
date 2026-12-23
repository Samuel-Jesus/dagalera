import { existsSync, readFileSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import pg from "pg";

function aplicarEnv(arquivo, sobrescrever, reservadas) {
  if (!existsSync(arquivo)) return;
  for (const linha of readFileSync(arquivo, "utf8").split(/\r?\n/)) {
    const texto = linha.trim();
    if (texto === "" || texto.startsWith("#")) continue;
    const corte = texto.indexOf("=");
    if (corte < 0) continue;
    const chave = texto.slice(0, corte).trim();
    if (reservadas.has(chave)) continue;
    if (!sobrescrever && process.env[chave] !== undefined) continue;
    let valor = texto.slice(corte + 1).trim();
    if (
      (valor.startsWith('"') && valor.endsWith('"')) ||
      (valor.startsWith("'") && valor.endsWith("'"))
    ) {
      valor = valor.slice(1, -1);
    }
    process.env[chave] = valor;
  }
}

function urlComSsl(url) {
  return url.replace(/\bsslmode=require\b/g, "sslmode=verify-full");
}

const reservadas = new Set(Object.keys(process.env));
aplicarEnv(".env", false, reservadas);
aplicarEnv(".env.local", true, reservadas);

const url = process.env.DATABASE_URL?.trim() ?? "";
const files = (await readdir("migrations").catch(() => []))
  .filter((f) => f.endsWith(".sql"))
  .sort();
if (url === "" || files.length === 0) {
  console.log("migrate: nothing to do");
  process.exit(0);
}
const client = new pg.Client({
  connectionString: urlComSsl(process.env.DATABASE_URL_UNPOOLED?.trim() || url),
});
await client.connect();
try {
  await client.query("set lock_timeout = '60s'");
  await client.query("select pg_advisory_lock(7272741)");
  await client.query(
    "create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())",
  );
  const done = new Set((await client.query("select name from schema_migrations")).rows.map((r) => r.name));
  for (const file of files.filter((f) => !done.has(f))) {
    await client.query("begin");
    try {
      await client.query(await readFile(`migrations/${file}`, "utf8"));
      await client.query("insert into schema_migrations (name) values ($1)", [file]);
      await client.query("commit");
      console.log(`migrate: applied ${file}`);
    } catch (error) {
      await client.query("rollback");
      throw error;
    }
  }
} finally {
  await client.end();
}
