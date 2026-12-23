import { contextoDoOrganizador, respostaDoEvento } from "@/lib/acesso";
import { atualizarTarefa, buscarTarefa, removerTarefa } from "@/lib/eventos";
import { erro, json, lerJson, textoDoCampo } from "@/lib/http";
import { normalizarNome } from "@/lib/telefone";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string; tarefaId: string }> };

export async function PATCH(request: Request, contexto: Params) {
  const { id, tarefaId } = await contexto.params;
  const acesso = await contextoDoOrganizador(id);
  if ("resposta" in acesso) return acesso.resposta;
  if (!(await buscarTarefa(id, tarefaId))) {
    return erro("Tarefa não encontrada.", 404);
  }

  const titulo = normalizarNome(textoDoCampo(await lerJson(request), "titulo"));
  if (!titulo) {
    return erro("Descreva a tarefa, com até 80 caracteres.", 400);
  }

  await atualizarTarefa(tarefaId, titulo);
  const evento = await respostaDoEvento(id);
  return evento instanceof Response ? evento : json(evento);
}

export async function DELETE(_request: Request, contexto: Params) {
  const { id, tarefaId } = await contexto.params;
  const acesso = await contextoDoOrganizador(id);
  if ("resposta" in acesso) return acesso.resposta;
  if (!(await buscarTarefa(id, tarefaId))) {
    return erro("Tarefa não encontrada.", 404);
  }
  await removerTarefa(tarefaId);
  const evento = await respostaDoEvento(id);
  return evento instanceof Response ? evento : json(evento);
}
