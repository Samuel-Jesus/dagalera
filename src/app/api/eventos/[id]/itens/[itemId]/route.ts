import { contextoDoOrganizador, respostaDoEvento } from "@/lib/acesso";
import { precoDoCorpo } from "@/lib/churrasco";
import { atualizarItem, buscarItem, removerItem } from "@/lib/eventos";
import { erro, json, lerJson, textoDoCampo } from "@/lib/http";
import { tagsDoCorpo } from "@/lib/tags-item";
import { normalizarNome, normalizarTextoOpcional } from "@/lib/telefone";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string; itemId: string }> };

export async function PATCH(request: Request, contexto: Params) {
  const { id, itemId } = await contexto.params;
  const acesso = await contextoDoOrganizador(id);
  if ("resposta" in acesso) return acesso.resposta;
  const item = await buscarItem(id, itemId);
  if (!item) {
    return erro("Item não encontrado.", 404);
  }

  const corpo = await lerJson(request);
  const nome = normalizarNome(textoDoCampo(corpo, "nome"));
  if (!nome) {
    return erro("Dê um nome ao item, com até 80 caracteres.", 400);
  }
  const quantidadeBruta = textoDoCampo(corpo, "quantidade");
  const observacaoBruta = textoDoCampo(corpo, "observacao");
  const quantidade = quantidadeBruta.trim() === "" ? null : normalizarTextoOpcional(quantidadeBruta, 40);
  const observacao = observacaoBruta.trim() === "" ? null : normalizarTextoOpcional(observacaoBruta, 140);
  if (quantidadeBruta.trim() !== "" && !quantidade) {
    return erro("A quantidade pode ter até 40 caracteres.", 400);
  }
  if (observacaoBruta.trim() !== "" && !observacao) {
    return erro("A observação pode ter até 140 caracteres.", 400);
  }

  const tags = typeof corpo === "object" && corpo !== null && "tags" in corpo ? tagsDoCorpo(corpo) : item.tags;
  if (!tags) {
    return erro("Use até 6 tags, cada uma com até 24 caracteres.", 400);
  }

  const precoInformado = typeof corpo === "object" && corpo !== null && "preco" in corpo;
  const preco = precoInformado ? precoDoCorpo(corpo) : item.preco;
  if (preco === false) {
    return erro("Informe um preço válido, ou deixe o campo vazio.", 400);
  }

  await atualizarItem(itemId, nome, quantidade, observacao, tags, preco);
  const evento = await respostaDoEvento(id);
  return evento instanceof Response ? evento : json(evento);
}

export async function DELETE(_request: Request, contexto: Params) {
  const { id, itemId } = await contexto.params;
  const acesso = await contextoDoOrganizador(id);
  if ("resposta" in acesso) return acesso.resposta;
  if (!(await buscarItem(id, itemId))) {
    return erro("Item não encontrado.", 404);
  }
  await removerItem(itemId);
  const evento = await respostaDoEvento(id);
  return evento instanceof Response ? evento : json(evento);
}
