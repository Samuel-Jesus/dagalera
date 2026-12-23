import { contextoDoEvento, respostaDoEvento } from "@/lib/acesso";
import { buscarItem, marcarItem, participanteEhOrganizador, participanteEhResponsavelItem } from "@/lib/eventos";
import { erro, json, lerJson } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  contexto: { params: Promise<{ id: string; itemId: string }> },
) {
  const { id, itemId } = await contexto.params;
  const acesso = await contextoDoEvento(id);
  if ("resposta" in acesso) return acesso.resposta;
  if (!(await buscarItem(id, itemId))) {
    return erro("Item não encontrado.", 404);
  }

  const organizador = participanteEhOrganizador(acesso.participante);
  const responsavel = await participanteEhResponsavelItem(itemId, acesso.participante.id);
  if (!organizador && !responsavel) {
    return erro("Só quem vai comprar ou quem organiza pode marcar como feito.", 403);
  }

  const corpo = await lerJson(request);
  const feito = typeof corpo === "object" && corpo !== null && (corpo as { feito?: unknown }).feito === true;
  await marcarItem(itemId, feito);
  const evento = await respostaDoEvento(id);
  return evento instanceof Response ? evento : json(evento);
}
