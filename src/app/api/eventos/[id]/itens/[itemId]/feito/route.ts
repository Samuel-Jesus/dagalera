import { contextoDoEvento, respostaDoEvento } from "@/lib/acesso";
import { buscarItem, marcarItem, participanteEhOrganizador, participanteEhResponsavelItem } from "@/lib/eventos";
import { erro, json, lerJson, textoDoCampo } from "@/lib/http";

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

  const corpo = await lerJson(request);
  const papel = textoDoCampo(corpo, "papel");
  if (papel !== "comprar" && papel !== "organizar") {
    return erro("Escolha comprar ou organizar.", 400);
  }

  const organizador = participanteEhOrganizador(acesso.participante);
  const responsavel = await participanteEhResponsavelItem(itemId, acesso.participante.id, papel);
  if (!organizador && !responsavel) {
    return erro("Só quem está nessa responsabilidade pode marcar como feito.", 403);
  }

  const feito = typeof corpo === "object" && corpo !== null && (corpo as { feito?: unknown }).feito === true;
  await marcarItem(itemId, papel === "comprar" ? "compra_feita" : "organizacao_feita", feito);
  const evento = await respostaDoEvento(id);
  return evento instanceof Response ? evento : json(evento);
}
