import { contextoDoEvento, respostaDoEvento } from "@/lib/acesso";
import { buscarNotaCompra, participanteEhOrganizador, removerNotaCompra } from "@/lib/eventos";
import { erro, json } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function DELETE(
  _request: Request,
  contexto: { params: Promise<{ id: string; notaId: string }> },
) {
  const { id, notaId } = await contexto.params;
  const acesso = await contextoDoEvento(id);
  if ("resposta" in acesso) return acesso.resposta;

  const nota = await buscarNotaCompra(id, notaId);
  if (!nota) {
    return erro("Nota não encontrada.", 404);
  }

  const organizador = participanteEhOrganizador(acesso.participante);
  const dono = nota.criado_por === acesso.participante.id;
  if (!organizador && !dono) {
    return erro("Só quem guardou a nota ou quem organiza pode tirar.", 403);
  }

  await removerNotaCompra(notaId);
  const evento = await respostaDoEvento(id);
  return evento instanceof Response ? evento : json(evento);
}
