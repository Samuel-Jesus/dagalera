import { contextoDoEvento, contextoDoOrganizador, respostaDoEvento } from "@/lib/acesso";
import { buscarParticipantePorId, buscarTarefa, definirResponsavelTarefa } from "@/lib/eventos";
import { erro, json, lerJson, textoDoCampo } from "@/lib/http";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string; tarefaId: string }> };

export async function POST(request: Request, contexto: Params) {
  const { id, tarefaId } = await contexto.params;
  const tarefa = await buscarTarefa(id, tarefaId);
  if (!tarefa) {
    return erro("Tarefa não encontrada.", 404);
  }
  if (tarefa.feita) {
    return erro("Essa tarefa já foi feita. Reabra a tarefa para mudar quem faz.", 400);
  }

  const participanteId = textoDoCampo(await lerJson(request), "participanteId");
  if (participanteId) {
    const acesso = await contextoDoOrganizador(id);
    if ("resposta" in acesso) return acesso.resposta;
    const pessoa = await buscarParticipantePorId(id, participanteId);
    if (!pessoa) {
      return erro("Essa pessoa ainda não confirmou presença.", 400);
    }
    await definirResponsavelTarefa(tarefaId, pessoa.id, true);
  } else {
    const acesso = await contextoDoEvento(id);
    if ("resposta" in acesso) return acesso.resposta;
    await definirResponsavelTarefa(tarefaId, acesso.participante.id, true);
  }

  const evento = await respostaDoEvento(id);
  return evento instanceof Response ? evento : json(evento);
}

export async function DELETE(request: Request, contexto: Params) {
  const { id, tarefaId } = await contexto.params;
  const tarefa = await buscarTarefa(id, tarefaId);
  if (!tarefa) {
    return erro("Tarefa não encontrada.", 404);
  }
  if (tarefa.feita) {
    return erro("Essa tarefa já foi feita. Reabra a tarefa para mudar quem faz.", 400);
  }

  const participanteId = textoDoCampo(await lerJson(request), "participanteId");
  if (participanteId) {
    const acesso = await contextoDoOrganizador(id);
    if ("resposta" in acesso) return acesso.resposta;
    await definirResponsavelTarefa(tarefaId, participanteId, false);
  } else {
    const acesso = await contextoDoEvento(id);
    if ("resposta" in acesso) return acesso.resposta;
    await definirResponsavelTarefa(tarefaId, acesso.participante.id, false);
  }

  const evento = await respostaDoEvento(id);
  return evento instanceof Response ? evento : json(evento);
}
