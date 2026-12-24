import { contextoDoOrganizadorGestao } from "@/lib/acesso";
import { atualizarStatusEvento, buscarEvento, montarEventoAberto } from "@/lib/eventos";
import { erro, json, lerJson } from "@/lib/http";
import { notificarConfirmados } from "@/lib/notificacoes";
import { statusEventoDe, statusEventoValido, textoAvisoStatus } from "@/lib/status-evento";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, contexto: { params: Promise<{ id: string }> }) {
  const { id } = await contexto.params;
  const acesso = await contextoDoOrganizadorGestao(id);
  if ("resposta" in acesso) return acesso.resposta;

  const corpo = await lerJson(request);
  const bruto = typeof corpo === "object" && corpo !== null ? (corpo as Record<string, unknown>) : {};
  if (!statusEventoValido(bruto.status)) {
    return erro("Escolha um status do evento.", 400);
  }

  const atual = statusEventoDe(acesso.evento.status);
  if (atual !== bruto.status) {
    await atualizarStatusEvento(id, bruto.status);
    await notificarConfirmados(id, textoAvisoStatus(bruto.status), "inicio", acesso.participante.id);
  }

  const evento = await buscarEvento(id);
  if (!evento) return erro("Evento não encontrado.", 404);
  return json(await montarEventoAberto(evento, acesso.participante));
}
