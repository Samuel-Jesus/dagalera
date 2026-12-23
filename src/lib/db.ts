import { readdir, readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import pg from "pg";

const cache = globalThis as unknown as {
  dbPool?: pg.Pool;
  dbLocal?: Promise<PGlite>;
  dbMigracao?: Promise<void>;
};

function urlDoBanco(): string {
  return (process.env.DATABASE_URL?.trim() ?? "").replace(/\bsslmode=require\b/g, "sslmode=verify-full");
}

export async function sql<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  const databaseUrl = urlDoBanco();
  if (databaseUrl !== "") {
    cache.dbPool ??= new pg.Pool({ connectionString: databaseUrl, max: 5 });
    return (await cache.dbPool.query(text, params)).rows as T[];
  }
  const published = (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";
  const building =
    process.env.npm_lifecycle_event === "build" || process.env.NEXT_PHASE === "phase-production-build";
  if (published && !building) {
    throw new Error("DATABASE_URL is not set: declare the database in cursor-app.json and publish again");
  }
  cache.dbLocal ??= startLocal().catch((error: unknown) => {
    cache.dbLocal = undefined;
    throw error;
  });
  const db = await cache.dbLocal;
  cache.dbMigracao ??= aplicarMigracoes(db).finally(() => {
    cache.dbMigracao = undefined;
  });
  await cache.dbMigracao;
  return (await db.query<T>(text, params)).rows;
}

async function startLocal(): Promise<PGlite> {
  const db = new PGlite(process.env.NODE_ENV === "production" ? undefined : ".pglite");
  try {
    await aplicarMigracoes(db);
    return db;
  } catch (error) {
    await db.close().catch(() => undefined);
    throw error;
  }
}

async function aplicarMigracoes(db: PGlite): Promise<void> {
  await db.exec("create table if not exists schema_migrations (name text primary key)");
  const done = new Set(
    (await db.query<{ name: string }>("select name from schema_migrations")).rows.map((r) => r.name),
  );
  const files = (await readdir("migrations").catch(() => [])).filter((f) => f.endsWith(".sql")).sort();
  for (const file of files.filter((f) => !done.has(f))) {
    const migration = await readFile(`migrations/${file}`, "utf8");
    await db.transaction(async (tx) => {
      await tx.exec(migration);
      await tx.query("insert into schema_migrations (name) values ($1)", [file]);
    });
  }
}
