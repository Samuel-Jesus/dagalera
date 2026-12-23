import { sql } from "@/lib/db";

export type ConvidadoPublico = { nome: string };

export async function listarNomes(): Promise<ConvidadoPublico[]> {
  return sql<ConvidadoPublico>("select nome from convidados order by criado_em asc, nome asc");
}

export async function buscarPorTelefone(telefone: string): Promise<{ nome: string } | null> {
  const linhas = await sql<{ nome: string }>("select nome from convidados where telefone = $1", [telefone]);
  return linhas[0] ?? null;
}

export async function entrarOuAtualizar(telefone: string, nome: string): Promise<void> {
  await sql(
    `insert into convidados (telefone, nome)
     values ($1, $2)
     on conflict (telefone) do update
       set nome = excluded.nome,
           atualizado_em = now()`,
    [telefone, nome],
  );
}
