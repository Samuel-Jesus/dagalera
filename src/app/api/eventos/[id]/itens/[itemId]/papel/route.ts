import { contextoDoEvento, contextoDoOrganizador, respostaDoEvento } from "@/lib/acesso";
import { buscarItem, buscarParticipantePorId, definirResponsavelItem } from "@/lib/eventos";
import { erro, json, lerJson, textoDoCampo } from "@/lib/http";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string; itemId: string }> };

function papelValido(valor: string): valor is "comprar" | "organizar" {
  return valor === "comprar" || valor === "organizar";
}

export async function POST(request: Request, contexto: Params) {
  const { id, itemId } = await contexto.params;
  const corpo = await lerJson(request);
  const papel = textoDoCampo(corpo, "papel");
  if (!papelValido(papel)) {
    return erro("Escolha comprar ou organizar.", 400);
  }
  if (!(await buscarItem(id, itemId))) {
    return erro("Item não encontrado.", 404);
  }

  const participanteId = textoDoCampo(corpo, "participanteId");
  if (participanteId) {
    const acesso = await contextoDoOrganizador(id);
    if ("resposta" in acesso) return acesso.resposta;
    const pessoa = await buscarParticipantePorId(id, participanteId);
    if (!pessoa) {
      return erro("Essa pessoa ainda não confirmou presença.", 400);
    }
    await definirResponsavelItem(itemId, pessoa.id, papel, true);
  } else {
    const acesso = await contextoDoEvento(id);
    if ("resposta" in acesso) return acesso.resposta;
    await definirResponsavelItem(itemId, acesso.participante.id, papel, true);
  }

  const evento = await respostaDoEvento(id);
  return evento instanceof Response ? evento : json(evento);
}

export async function DELETE(request: Request, contexto: Params) {
  const { id, itemId } = await contexto.params;
  const corpo = await lerJson(request);
  const papel = textoDoCampo(corpo, "papel");
  if (!papelValido(papel)) {
    return erro("Escolha comprar ou organizar.", 400);
  }
  if (!(await buscarItem(id, itemId))) {
    return erro("Item não encontrado.", 404);
  }

  const participanteId = textoDoCampo(corpo, "participanteId");
  if (participanteId) {
    const acesso = await contextoDoOrganizador(id);
    if ("resposta" in acesso) return acesso.resposta;
    await definirResponsavelItem(itemId, participanteId, papel, false);
  } else {
    const acesso = await contextoDoEvento(id);
    if ("resposta" in acesso) return acesso.resposta;
    await definirResponsavelItem(itemId, acesso.participante.id, papel, false);
  }

  const evento = await respostaDoEvento(id);
  return evento instanceof Response ? evento : json(evento);
}
