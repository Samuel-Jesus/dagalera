import { contextoDoOrganizador, respostaDoEvento } from "@/lib/acesso";
import { criarTarefa } from "@/lib/eventos";
import { erro, json, lerJson, textoDoCampo } from "@/lib/http";
import { normalizarNome } from "@/lib/telefone";

export const dynamic = "force-dynamic";

export async function POST(request: Request, contexto: { params: Promise<{ id: string }> }) {
  const { id } = await contexto.params;
  const acesso = await contextoDoOrganizador(id);
  if ("resposta" in acesso) return acesso.resposta;

  const titulo = normalizarNome(textoDoCampo(await lerJson(request), "titulo"));
  if (!titulo) {
    return erro("Descreva a tarefa, com até 80 caracteres.", 400);
  }

  await criarTarefa(id, titulo);
  const evento = await respostaDoEvento(id);
  return evento instanceof Response ? evento : json(evento);
}
