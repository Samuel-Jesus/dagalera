import { contextoDoEvento, respostaDoEvento } from "@/lib/acesso";
import { buscarBrincadeira, participanteEhOrganizador, removerBrincadeira } from "@/lib/eventos";
import { erro, json } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function DELETE(
  _request: Request,
  contexto: { params: Promise<{ id: string; brincadeiraId: string }> },
) {
  const { id, brincadeiraId } = await contexto.params;
  const acesso = await contextoDoEvento(id);
  if ("resposta" in acesso) return acesso.resposta;

  const brincadeira = await buscarBrincadeira(id, brincadeiraId);
  if (!brincadeira) {
    return erro("Brincadeira não encontrada.", 404);
  }

  const organizador = participanteEhOrganizador(acesso.participante);
  const dono = brincadeira.criado_por === acesso.participante.id;
  if (!organizador && !dono) {
    return erro("Só quem colocou o link ou quem organiza pode tirar essa brincadeira.", 403);
  }

  await removerBrincadeira(brincadeiraId);
  const evento = await respostaDoEvento(id);
  return evento instanceof Response ? evento : json(evento);
}
