import { sql } from "@/lib/db";

export type PessoaConta = {
  telefone: string;
  nome: string;
};

export async function buscarPessoa(telefone: string): Promise<PessoaConta | null> {
  const linhas = await sql<PessoaConta>("select telefone, nome from pessoas where telefone = $1", [telefone]);
  return linhas[0] ?? null;
}

export async function buscarOuRecuperarPessoa(telefone: string): Promise<PessoaConta | null> {
  const existente = await buscarPessoa(telefone);
  if (existente) return existente;

  const participantes = await sql<{ nome: string }>(
    `select nome
     from participantes
     where telefone = $1
     order by atualizado_em desc
     limit 1`,
    [telefone],
  );
  const nome = participantes[0]?.nome;
  if (!nome) return null;

  return cadastrarPessoaSeFaltar(telefone, nome);
}

export async function cadastrarPessoaSeFaltar(telefone: string, nome: string): Promise<PessoaConta> {
  await sql(
    `insert into pessoas (telefone, nome)
     values ($1, $2)
     on conflict (telefone) do nothing`,
    [telefone, nome],
  );
  const pessoa = await buscarPessoa(telefone);
  if (!pessoa) {
    throw new Error("Não foi possível gravar a conta.");
  }
  return pessoa;
}

export async function atualizarNomePessoa(telefone: string, nome: string): Promise<void> {
  await sql(
    `update pessoas
     set nome = $1, atualizado_em = now()
     where telefone = $2`,
    [nome, telefone],
  );
}
