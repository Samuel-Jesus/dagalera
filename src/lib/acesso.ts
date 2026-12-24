import { erro } from "@/lib/http";
import {
  buscarEvento,
  buscarParticipante,
  montarEventoAberto,
  participanteEhOrganizador,
} from "@/lib/eventos";
import { telefoneDaSessao } from "@/lib/sessao";
import { eventoAceitaMudanca, statusEventoDe, textoEventoFechado } from "@/lib/status-evento";
import type { EventoAberto } from "@/lib/tipos";

export async function contextoDoParticipante(eventoId: string) {
  const evento = await buscarEvento(eventoId);
  if (!evento) {
    return { resposta: erro("Evento não encontrado.", 404) };
  }

  const telefone = await telefoneDaSessao();
  if (!telefone) {
    return { resposta: erro("Entre com seu telefone para continuar.", 401) };
  }

  const participante = await buscarParticipante(eventoId, telefone);
  if (!participante) {
    return { resposta: erro("Confirme presença neste evento para continuar.", 401) };
  }

  return { evento, participante };
}

export async function contextoDoEventoLeitura(eventoId: string) {
  const contexto = await contextoDoParticipante(eventoId);
  if ("resposta" in contexto) return contexto;
  if (contexto.participante.nome_confirmado === false) {
    return { resposta: erro("Confirme seu nick para continuar.", 403) };
  }
  return contexto;
}

export async function contextoDoEvento(eventoId: string) {
  const contexto = await contextoDoEventoLeitura(eventoId);
  if ("resposta" in contexto) return contexto;
  const status = statusEventoDe(contexto.evento.status);
  if (!eventoAceitaMudanca(status)) {
    return { resposta: erro(textoEventoFechado(status), 409) };
  }
  return contexto;
}

export async function contextoDoOrganizador(eventoId: string) {
  const contexto = await contextoDoEvento(eventoId);
  if ("resposta" in contexto) return contexto;
  if (!participanteEhOrganizador(contexto.participante)) {
    return { resposta: erro("Só quem organiza o evento pode fazer isso.", 403) };
  }
  return contexto;
}

export async function contextoDoOrganizadorGestao(eventoId: string) {
  const contexto = await contextoDoEventoLeitura(eventoId);
  if ("resposta" in contexto) return contexto;
  if (!participanteEhOrganizador(contexto.participante)) {
    return { resposta: erro("Só quem organiza o evento pode fazer isso.", 403) };
  }
  return contexto;
}

export async function respostaDoEvento(eventoId: string): Promise<EventoAberto | Response> {
  const contexto = await contextoDoEventoLeitura(eventoId);
  if ("resposta" in contexto && contexto.resposta) return contexto.resposta;
  if (!("evento" in contexto) || !contexto.evento || !contexto.participante) {
    return erro("Não foi possível abrir o evento.", 500);
  }
  return montarEventoAberto(contexto.evento, contexto.participante);
}
