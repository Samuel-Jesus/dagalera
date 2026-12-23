import { contextoDoEvento, respostaDoEvento } from "@/lib/acesso";
import { buscarBrincadeira, definirVotoBrincadeira } from "@/lib/eventos";
import { erro, json } from "@/lib/http";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string; brincadeiraId: string }> };

async function votar(contexto: Params, ativo: boolean) {
  const { id, brincadeiraId } = await contexto.params;
  const acesso = await contextoDoEvento(id);
  if ("resposta" in acesso) return acesso.resposta;
  if (!(await buscarBrincadeira(id, brincadeiraId))) {
    return erro("Brincadeira não encontrada.", 404);
  }

  await definirVotoBrincadeira(brincadeiraId, acesso.participante.id, ativo);
  const evento = await respostaDoEvento(id);
  return evento instanceof Response ? evento : json(evento);
}

export async function POST(_request: Request, contexto: Params) {
  return votar(contexto, true);
}

export async function DELETE(_request: Request, contexto: Params) {
  return votar(contexto, false);
}
