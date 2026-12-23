import { contextoDoEvento, contextoDoOrganizador, respostaDoEvento } from "@/lib/acesso";
import { buscarItem, buscarParticipantePorId, definirResponsavelItem } from "@/lib/eventos";
import { erro, json, lerJson, textoDoCampo } from "@/lib/http";
import { notificarOrganizadores, notificarPessoa } from "@/lib/notificacoes";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string; itemId: string }> };

export async function POST(request: Request, contexto: Params) {
  const { id, itemId } = await contexto.params;
  const item = await buscarItem(id, itemId);
  if (!item) {
    return erro("Item não encontrado.", 404);
  }
  if (item.compra_feita) {
    return erro("Essa compra já foi feita. Reabra o item para mudar quem compra.", 400);
  }

  const participanteId = textoDoCampo(await lerJson(request), "participanteId");
  if (participanteId) {
    const acesso = await contextoDoOrganizador(id);
    if ("resposta" in acesso) return acesso.resposta;
    const pessoa = await buscarParticipantePorId(id, participanteId);
    if (!pessoa) {
      return erro("Essa pessoa ainda não confirmou presença.", 400);
    }
    await definirResponsavelItem(itemId, pessoa.id, true);
    await notificarPessoa(
      id,
      pessoa.id,
      `Você ficou com a compra de ${item.nome}.`,
      "compras",
      acesso.participante.id,
    );
    await notificarOrganizadores(
      id,
      `${pessoa.nome} vai comprar ${item.nome}.`,
      "compras",
      [acesso.participante.id, pessoa.id],
    );
  } else {
    const acesso = await contextoDoEvento(id);
    if ("resposta" in acesso) return acesso.resposta;
    await definirResponsavelItem(itemId, acesso.participante.id, true);
    await notificarOrganizadores(
      id,
      `${acesso.participante.nome} vai comprar ${item.nome}.`,
      "compras",
      acesso.participante.id,
    );
  }

  const evento = await respostaDoEvento(id);
  return evento instanceof Response ? evento : json(evento);
}

export async function DELETE(request: Request, contexto: Params) {
  const { id, itemId } = await contexto.params;
  const item = await buscarItem(id, itemId);
  if (!item) {
    return erro("Item não encontrado.", 404);
  }
  if (item.compra_feita) {
    return erro("Essa compra já foi feita. Reabra o item para mudar quem compra.", 400);
  }

  const participanteId = textoDoCampo(await lerJson(request), "participanteId");
  if (participanteId) {
    const acesso = await contextoDoOrganizador(id);
    if ("resposta" in acesso) return acesso.resposta;
    const pessoa = await buscarParticipantePorId(id, participanteId);
    await definirResponsavelItem(itemId, participanteId, false);
    if (pessoa) {
      await notificarPessoa(
        id,
        pessoa.id,
        `Você saiu da compra de ${item.nome}.`,
        "compras",
        acesso.participante.id,
      );
    }
  } else {
    const acesso = await contextoDoEvento(id);
    if ("resposta" in acesso) return acesso.resposta;
    await definirResponsavelItem(itemId, acesso.participante.id, false);
    await notificarOrganizadores(
      id,
      `${acesso.participante.nome} não vai mais comprar ${item.nome}.`,
      "compras",
      acesso.participante.id,
    );
  }

  const evento = await respostaDoEvento(id);
  return evento instanceof Response ? evento : json(evento);
}
