import {
  aplicarBebidasDoPerfilSeFaltar,
  buscarEvento,
  buscarParticipante,
  eventoPublico,
  listarEventosDaPessoa,
  montarEventoAberto,
} from "@/lib/eventos";
import { buscarOuRecuperarPessoa } from "@/lib/pessoas";
import { telefoneDaSessao } from "@/lib/sessao";
import type { EventoAberto, EventoFechado, EventoResumo } from "@/lib/tipos";

export type SessaoHome = {
  autenticado: boolean;
  nome: string | null;
  eventos: EventoResumo[];
};

export type EventoPagina = EventoAberto | EventoFechado | null;

export async function lerSessaoHome(): Promise<SessaoHome> {
  const telefone = await telefoneDaSessao();
  if (!telefone) {
    return { autenticado: false, nome: null, eventos: [] };
  }

  const pessoa = await buscarOuRecuperarPessoa(telefone);
  if (!pessoa) {
    return { autenticado: false, nome: null, eventos: [] };
  }

  return {
    autenticado: true,
    nome: pessoa.nome,
    eventos: await listarEventosDaPessoa(telefone),
  };
}

export async function lerEventoPagina(id: string): Promise<EventoPagina> {
  const evento = await buscarEvento(id);
  if (!evento) return null;

  const telefone = await telefoneDaSessao();
  const participanteBruto = telefone ? await buscarParticipante(id, telefone) : null;
  const participante =
    participanteBruto && participanteBruto.nome_confirmado === false
      ? await aplicarBebidasDoPerfilSeFaltar(participanteBruto)
      : participanteBruto;
  if (!participante) {
    const pessoa = telefone ? await buscarOuRecuperarPessoa(telefone) : null;
    return {
      autenticado: false,
      evento: eventoPublico(evento),
      nome: pessoa?.nome ?? null,
    };
  }

  return montarEventoAberto(evento, participante);
}
