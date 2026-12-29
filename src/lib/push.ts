import * as webpush from "web-push";
import { sql } from "@/lib/db";
import { idiomaDe, type Idioma } from "@/lib/idioma";
import { traduzirNotificacao } from "@/lib/traduzir-notificacao";
import type { DestinoNotificacao } from "@/lib/tipos";

type ChavesVapid = {
  publica: string;
  privada: string;
};

type InscricaoLinha = {
  endpoint: string;
  p256dh: string;
  auth: string;
  idioma: string;
};

const cache = globalThis as unknown as {
  pushChaves?: Promise<ChavesVapid>;
};

function assuntoVapid(): string {
  const bruto = process.env.VAPID_SUBJECT?.trim() ?? "";
  if (bruto.startsWith("mailto:") || bruto.startsWith("https://")) return bruto;
  return "mailto:dagalera@localhost";
}

function chavesDoAmbiente(): ChavesVapid | null {
  const publica = process.env.VAPID_PUBLIC_KEY?.trim() ?? "";
  const privada = process.env.VAPID_PRIVATE_KEY?.trim() ?? "";
  if (!publica || !privada) return null;
  return { publica, privada };
}

async function gravarChavesGeradas(): Promise<ChavesVapid> {
  const geradas = webpush.generateVAPIDKeys();
  await sql(
    `insert into push_chaves (id, publica, privada)
     values ('vapid', $1, $2)
     on conflict (id) do nothing`,
    [geradas.publicKey, geradas.privateKey],
  );
  const linhas = await sql<{ publica: string; privada: string }>(
    "select publica, privada from push_chaves where id = 'vapid'",
  );
  const salvas = linhas[0];
  if (!salvas) throw new Error("Não foi possível gravar as chaves de push.");
  return { publica: salvas.publica, privada: salvas.privada };
}

async function chavesVapid(): Promise<ChavesVapid> {
  const ambiente = chavesDoAmbiente();
  if (ambiente) return ambiente;
  cache.pushChaves ??= gravarChavesGeradas().catch((erro: unknown) => {
    cache.pushChaves = undefined;
    throw erro;
  });
  return cache.pushChaves;
}

export async function chavePublicaPush(): Promise<string> {
  return (await chavesVapid()).publica;
}

async function prepararEnvio(): Promise<void> {
  const chaves = await chavesVapid();
  webpush.setVapidDetails(assuntoVapid(), chaves.publica, chaves.privada);
}

function urlDoAviso(eventoId: string, destino: DestinoNotificacao): string {
  return destino === "inicio" ? `/e/${eventoId}` : `/e/${eventoId}#${destino}`;
}

function inscricaoValida(dados: {
  endpoint?: unknown;
  p256dh?: unknown;
  auth?: unknown;
}): { endpoint: string; p256dh: string; auth: string } | null {
  const endpoint = typeof dados.endpoint === "string" ? dados.endpoint.trim() : "";
  const p256dh = typeof dados.p256dh === "string" ? dados.p256dh.trim() : "";
  const auth = typeof dados.auth === "string" ? dados.auth.trim() : "";
  if (!endpoint.startsWith("https://") || endpoint.length > 2048) return null;
  if (!p256dh || p256dh.length > 256 || !auth || auth.length > 256) return null;
  return { endpoint, p256dh, auth };
}

export function lerInscricaoDoCorpo(corpo: unknown): {
  endpoint: string;
  p256dh: string;
  auth: string;
  idioma: Idioma;
} | null {
  if (typeof corpo !== "object" || corpo === null) return null;
  const bruto = corpo as {
    endpoint?: unknown;
    p256dh?: unknown;
    auth?: unknown;
    idioma?: unknown;
    keys?: { p256dh?: unknown; auth?: unknown };
  };
  const inscricao = inscricaoValida({
    endpoint: bruto.endpoint,
    p256dh: bruto.p256dh ?? bruto.keys?.p256dh,
    auth: bruto.auth ?? bruto.keys?.auth,
  });
  if (!inscricao) return null;
  return { ...inscricao, idioma: idiomaDe(bruto.idioma) };
}

export async function salvarInscricaoPush(
  telefone: string,
  inscricao: { endpoint: string; p256dh: string; auth: string; idioma: Idioma },
): Promise<void> {
  await sql(
    `insert into push_inscricoes (endpoint, telefone, p256dh, auth, idioma, atualizado_em)
     values ($1, $2, $3, $4, $5, now())
     on conflict (endpoint) do update
       set telefone = excluded.telefone,
           p256dh = excluded.p256dh,
           auth = excluded.auth,
           idioma = excluded.idioma,
           atualizado_em = now()`,
    [inscricao.endpoint, telefone, inscricao.p256dh, inscricao.auth, inscricao.idioma],
  );
}

export async function atualizarIdiomaPush(telefone: string, endpoint: string, idioma: Idioma): Promise<void> {
  await sql(
    `update push_inscricoes
     set idioma = $1, atualizado_em = now()
     where telefone = $2 and endpoint = $3`,
    [idioma, telefone, endpoint],
  );
}

export async function apagarInscricaoPush(telefone: string, endpoint: string): Promise<void> {
  await sql("delete from push_inscricoes where telefone = $1 and endpoint = $2", [telefone, endpoint]);
}

async function apagarEndpoint(endpoint: string): Promise<void> {
  await sql("delete from push_inscricoes where endpoint = $1", [endpoint]);
}

function falhaDeInscricao(erro: unknown): boolean {
  if (typeof erro !== "object" || erro === null || !("statusCode" in erro)) return false;
  const status = Number((erro as { statusCode?: unknown }).statusCode);
  return status === 404 || status === 410;
}

export async function enviarPushDaNotificacao(
  eventoId: string,
  participanteId: string,
  notificacaoId: string,
  texto: string,
  destino: DestinoNotificacao,
): Promise<void> {
  const pessoas = await sql<{ telefone: string | null; nome_evento: string }>(
    `select p.telefone, e.nome as nome_evento
     from participantes p
     join eventos e on e.id = p.evento_id
     where p.id = $1 and p.evento_id = $2`,
    [participanteId, eventoId],
  );
  const pessoa = pessoas[0];
  if (!pessoa?.telefone) return;

  const inscricoes = await sql<InscricaoLinha>(
    `select endpoint, p256dh, auth, idioma
     from push_inscricoes
     where telefone = $1`,
    [pessoa.telefone],
  );
  if (inscricoes.length === 0) return;

  await prepararEnvio();
  const url = urlDoAviso(eventoId, destino);

  await Promise.all(
    inscricoes.map(async (inscricao) => {
      const idioma = idiomaDe(inscricao.idioma);
      const corpo = JSON.stringify({
        titulo: pessoa.nome_evento,
        corpo: traduzirNotificacao(texto, idioma),
        url,
        eventoId,
        tag: notificacaoId,
      });
      try {
        await webpush.sendNotification(
          {
            endpoint: inscricao.endpoint,
            keys: { p256dh: inscricao.p256dh, auth: inscricao.auth },
          },
          corpo,
          { TTL: 60 * 60 * 12, urgency: "normal" },
        );
      } catch (erro) {
        if (falhaDeInscricao(erro)) await apagarEndpoint(inscricao.endpoint);
      }
    }),
  );
}
