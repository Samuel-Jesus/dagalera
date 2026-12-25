import { contextoDoParticipante } from "@/lib/acesso";
import { atualizarRecusaWhatsapp, montarEventoAberto } from "@/lib/eventos";
import { erro, json, lerJson } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, contexto: { params: Promise<{ id: string }> }) {
  const { id } = await contexto.params;
  const acesso = await contextoDoParticipante(id);
  if ("resposta" in acesso) return acesso.resposta;

  const corpo = await lerJson(request);
  const recusado =
    typeof corpo === "object" && corpo !== null ? (corpo as { recusado?: unknown }).recusado : undefined;
  if (typeof recusado !== "boolean") {
    return erro("Diga se você quer receber as mensagens de WhatsApp.", 400);
  }

  await atualizarRecusaWhatsapp(acesso.participante.id, recusado);
  return json(
    await montarEventoAberto(acesso.evento, {
      ...acesso.participante,
      whatsapp_recusado: recusado,
    }),
  );
}
