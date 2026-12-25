import { AREAS_TODAS, areasDoCorpo, itensChurrascoDoCorpo, pessoasChurrascoDoCorpo, temAlgumaArea } from "@/lib/areas-evento";
import { criarEvento } from "@/lib/eventos";
import { idiomaDoPedido } from "@/lib/idioma";
import { erro, json, lerJson, textoDoCampo } from "@/lib/http";
import { buscarOuRecuperarPessoa, cadastrarPessoaSeFaltar } from "@/lib/pessoas";
import { lerDadosQuando } from "@/lib/quando";
import { abrirSessao, telefoneDaSessao } from "@/lib/sessao";
import { normalizarNome, normalizarTelefoneBrasileiro } from "@/lib/telefone";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const corpo = await lerJson(request);
  const nomeEvento = normalizarNome(textoDoCampo(corpo, "nomeEvento"));
  const quando = lerDadosQuando(corpo);

  if (!nomeEvento) {
    return erro("Dê um nome ao evento, com até 80 caracteres.", 400);
  }
  if (!quando.ok) {
    return erro(quando.erro, 400);
  }

  const identidade = await identidadeParaCriar(corpo);
  if ("resposta" in identidade) return identidade.resposta;

  const areas = areasDoCorpo(corpo) ?? AREAS_TODAS;
  if (!temAlgumaArea(areas)) {
    return erro("Escolha pelo menos uma parte do evento.", 400);
  }
  const evento = await criarEvento(
    nomeEvento,
    identidade.telefone,
    identidade.nome,
    quando.dados,
    areas,
    {
      itens: areas.churrasco ? itensChurrascoDoCorpo(corpo) : [],
      pessoas: areas.churrasco ? pessoasChurrascoDoCorpo(corpo) : null,
    },
    idiomaDoPedido(request),
  );
  await abrirSessao(identidade.telefone);
  return json({ evento, nome: identidade.nome });
}

async function identidadeParaCriar(corpo: unknown) {
  const telefoneSessao = await telefoneDaSessao();
  if (telefoneSessao) {
    const pessoa = await buscarOuRecuperarPessoa(telefoneSessao);
    if (!pessoa) {
      return { resposta: erro("Entre com seu telefone para criar o evento.", 401) };
    }
    return { telefone: pessoa.telefone, nome: pessoa.nome };
  }

  const telefone = normalizarTelefoneBrasileiro(textoDoCampo(corpo, "telefone"));
  const nome = normalizarNome(textoDoCampo(corpo, "nome"));
  if (!telefone) {
    return { resposta: erro("Telefone inválido. Use DDD e o número.", 400) };
  }
  if (!nome) {
    return { resposta: erro("Informe um nome com até 80 caracteres.", 400) };
  }

  const pessoa = (await buscarOuRecuperarPessoa(telefone)) ?? (await cadastrarPessoaSeFaltar(telefone, nome));
  return { telefone: pessoa.telefone, nome: pessoa.nome };
}
