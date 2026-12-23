import { contextoDoEvento, respostaDoEvento } from "@/lib/acesso";
import { buscarTarefa, marcarTarefa, participanteEhOrganizador, participanteEhResponsavelTarefa } from "@/lib/eventos";
import { erro, json, lerJson } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  contexto: { params: Promise<{ id: string; tarefaId: string }> },
) {
  const { id, tarefaId } = await contexto.params;
  const acesso = await contextoDoEvento(id);
  if ("resposta" in acesso) return acesso.resposta;
  if (!(await buscarTarefa(id, tarefaId))) {
    return erro("Tarefa não encontrada.", 404);
  }

  const organizador = participanteEhOrganizador(acesso.participante);
  const responsavel = await participanteEhResponsavelTarefa(tarefaId, acesso.participante.id);
  if (!organizador && !responsavel) {
    return erro("Só quem está nessa tarefa pode marcar como feita.", 403);
  }

  const corpo = await lerJson(request);
  const feita = typeof corpo === "object" && corpo !== null && (corpo as { feita?: unknown }).feita === true;
  await marcarTarefa(tarefaId, feita);
  const evento = await respostaDoEvento(id);
  return evento instanceof Response ? evento : json(evento);
}
