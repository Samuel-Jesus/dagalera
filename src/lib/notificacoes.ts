import { sql } from "@/lib/db";
import { novoId } from "@/lib/ids";
import { enviarPushDaNotificacao } from "@/lib/push";
import type { DestinoNotificacao, NotificacaoPublica } from "@/lib/tipos";

const DESTINOS: DestinoNotificacao[] = [
  "inicio",
  "pessoas",
  "compras",
  "tarefas",
  "eu",
  "brincadeiras",
  "ajustes",
];

function destinoDe(valor: string): DestinoNotificacao {
  return DESTINOS.includes(valor as DestinoNotificacao) ? (valor as DestinoNotificacao) : "inicio";
}

function instantePublico(valor: Date | string): string {
  if (valor instanceof Date) return valor.toISOString();
  const data = new Date(valor);
  return Number.isNaN(data.getTime()) ? String(valor) : data.toISOString();
}

async function idsDoEvento(eventoId: string, soOrganizadores: boolean): Promise<string[]> {
  const linhas = await sql<{ id: string }>(
    soOrganizadores
      ? "select id from participantes where evento_id = $1 and organizador = true"
      : "select id from participantes where evento_id = $1",
    [eventoId],
  );
  return linhas.map((linha) => linha.id);
}

async function podarNotificacoes(participanteId: string): Promise<void> {
  await sql(
    `delete from notificacoes
     where id in (
       select id from notificacoes
       where participante_id = $1
       order by criado_em desc, id desc
       offset 50
     )`,
    [participanteId],
  );
}

export async function notificarPessoas(
  eventoId: string,
  destinatarios: string[],
  texto: string,
  destino: DestinoNotificacao,
  excetoId?: string | string[],
): Promise<void> {
  const ignorar = new Set(excetoId == null ? [] : Array.isArray(excetoId) ? excetoId : [excetoId]);
  const unicos = [...new Set(destinatarios)].filter((id) => id && !ignorar.has(id));
  for (const participanteId of unicos) {
    const notificacaoId = novoId();
    await sql(
      `insert into notificacoes (id, evento_id, participante_id, texto, destino)
       values ($1, $2, $3, $4, $5)`,
      [notificacaoId, eventoId, participanteId, texto, destino],
    );
    await podarNotificacoes(participanteId);
    try {
      await enviarPushDaNotificacao(eventoId, participanteId, notificacaoId, texto, destino);
    } catch {
      /* O sino continua, mesmo se o push falhar. */
    }
  }
}

export async function notificarPessoa(
  eventoId: string,
  participanteId: string,
  texto: string,
  destino: DestinoNotificacao,
  excetoId?: string,
): Promise<void> {
  await notificarPessoas(eventoId, [participanteId], texto, destino, excetoId);
}

export async function notificarConfirmados(
  eventoId: string,
  texto: string,
  destino: DestinoNotificacao,
  excetoId?: string | string[],
): Promise<void> {
  await notificarPessoas(eventoId, await idsDoEvento(eventoId, false), texto, destino, excetoId);
}

export async function notificarOrganizadores(
  eventoId: string,
  texto: string,
  destino: DestinoNotificacao,
  excetoId?: string | string[],
): Promise<void> {
  await notificarPessoas(eventoId, await idsDoEvento(eventoId, true), texto, destino, excetoId);
}

export async function listarNotificacoes(participanteId: string): Promise<NotificacaoPublica[]> {
  const linhas = await sql<{
    id: string;
    texto: string;
    destino: string;
    lida: boolean;
    criado_em: Date | string;
  }>(
    `select id, texto, destino, lida, criado_em
     from notificacoes
     where participante_id = $1
     order by criado_em desc, id desc
     limit 40`,
    [participanteId],
  );

  return linhas.map((linha) => ({
    id: linha.id,
    texto: linha.texto,
    destino: destinoDe(linha.destino),
    lida: Boolean(linha.lida),
    criadoEm: instantePublico(linha.criado_em),
  }));
}

export async function marcarNotificacoesLidas(participanteId: string): Promise<void> {
  await sql("update notificacoes set lida = true where participante_id = $1 and lida = false", [participanteId]);
}
