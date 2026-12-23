import { listarEventosDaPessoa } from "@/lib/eventos";
import { erro, json, lerJson, textoDoCampo } from "@/lib/http";
import { buscarOuRecuperarPessoa, cadastrarPessoaSeFaltar } from "@/lib/pessoas";
import { abrirSessao } from "@/lib/sessao";
import { normalizarNome, normalizarTelefoneBrasileiro } from "@/lib/telefone";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const corpo = await lerJson(request);
  const telefoneBruto = textoDoCampo(corpo, "telefone");
  const nomeBruto = textoDoCampo(corpo, "nome");
  if (telefoneBruto.length > 32 || nomeBruto.length > 120) {
    return erro("Telefone ou nome longos demais.", 400);
  }

  const telefone = normalizarTelefoneBrasileiro(telefoneBruto);
  if (!telefone) {
    return erro("Telefone inválido. Use DDD e o número.", 400);
  }

  if (!nomeBruto.trim()) {
    const pessoa = await buscarOuRecuperarPessoa(telefone);
    if (!pessoa) {
      return erro("Esse número ainda não tem conta. Toque em Cadastrar.", 409);
    }
    await abrirSessao(telefone);
    return json({
      autenticado: true,
      nome: pessoa.nome,
      eventos: await listarEventosDaPessoa(telefone),
    });
  }

  const nome = normalizarNome(nomeBruto);
  if (!nome) {
    return erro("Informe um nome com até 80 caracteres.", 400);
  }

  const jaTinha = await buscarOuRecuperarPessoa(telefone);
  const pessoa = jaTinha ?? (await cadastrarPessoaSeFaltar(telefone, nome));
  await abrirSessao(telefone);
  return json({
    autenticado: true,
    nome: pessoa.nome,
    eventos: await listarEventosDaPessoa(telefone),
    primeiraVez: !jaTinha,
  });
}
