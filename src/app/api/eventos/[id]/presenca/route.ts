import {
  buscarEvento,
  contarOrganizadores,
  eventoPublico,
  participanteEhOrganizador,
  removerParticipante,
} from "@/lib/eventos";
import { contextoDoParticipante } from "@/lib/acesso";
import { erro, json } from "@/lib/http";
import { notificarOrganizadores } from "@/lib/notificacoes";
import { buscarOuRecuperarPessoa } from "@/lib/pessoas";

export const dynamic = "force-dynamic";

export async function DELETE(_request: Request, contexto: { params: Promise<{ id: string }> }) {
  const { id } = await contexto.params;
  const acesso = await contextoDoParticipante(id);
  if ("resposta" in acesso) return acesso.resposta;

  if (participanteEhOrganizador(acesso.participante) && (await contarOrganizadores(id)) <= 1) {
    return erro("Antes de sair, coloque outra pessoa para organizar o evento.", 400);
  }

  await notificarOrganizadores(
    id,
    `${acesso.participante.nome} saiu da lista.`,
    "pessoas",
    acesso.participante.id,
  );
  await removerParticipante(acesso.participante.id);
  const evento = await buscarEvento(id);
  if (!evento) return erro("Evento não encontrado.", 404);

  const pessoa = acesso.participante.telefone
    ? await buscarOuRecuperarPessoa(acesso.participante.telefone)
    : null;
  return json({
    autenticado: false,
    evento: eventoPublico(evento),
    nome: pessoa?.nome ?? acesso.participante.nome,
  });
}
