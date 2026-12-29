import { aparelhoIos, appJaInstalado } from "@/lib/pwa";
import type { Idioma } from "@/lib/idioma";

export type EstadoPush =
  | "desligado"
  | "ligado"
  | "sem-suporte"
  | "precisa-instalar"
  | "recusado"
  | "indisponivel";

function bytesDaChave(chave: string): Uint8Array {
  const resto = chave.length % 4;
  const preenchida = `${chave}${"=".repeat(resto === 0 ? 0 : 4 - resto)}`.replace(/-/g, "+").replace(/_/g, "/");
  const bruto = window.atob(preenchida);
  const saida = new Uint8Array(bruto.length);
  for (let i = 0; i < bruto.length; i += 1) saida[i] = bruto.charCodeAt(i);
  return saida;
}

export function pushDoNavegador(): boolean {
  return (
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

export function precisaInstalarParaPush(): boolean {
  return aparelhoIos() && !appJaInstalado();
}

async function registroPush(): Promise<ServiceWorkerRegistration> {
  const atual = await navigator.serviceWorker.getRegistration("/");
  if (atual) return atual;
  return navigator.serviceWorker.register("/sw.js");
}

export async function inscricaoPushAtual(): Promise<PushSubscription | null> {
  if (!pushDoNavegador()) return null;
  const registro = await registroPush();
  return registro.pushManager.getSubscription();
}

async function chavePublicaDoServidor(): Promise<string | null> {
  const resposta = await fetch("/api/push", { cache: "no-store" });
  if (!resposta.ok) return null;
  const dados = (await resposta.json()) as { chavePublica?: string | null };
  return dados.chavePublica ?? null;
}

async function gravarInscricao(inscricao: PushSubscription, idioma: Idioma): Promise<boolean> {
  const json = inscricao.toJSON();
  const resposta = await fetch("/api/push", {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      endpoint: json.endpoint,
      p256dh: json.keys?.p256dh,
      auth: json.keys?.auth,
      idioma,
    }),
  });
  return resposta.ok;
}

export async function estadoPushAtual(): Promise<EstadoPush> {
  if (precisaInstalarParaPush()) return "precisa-instalar";
  if (!pushDoNavegador()) return "sem-suporte";
  if (Notification.permission === "denied") return "recusado";
  const chave = await chavePublicaDoServidor();
  if (!chave) return "indisponivel";
  const inscricao = await inscricaoPushAtual();
  return inscricao ? "ligado" : "desligado";
}

export async function ligarPush(idioma: Idioma): Promise<EstadoPush> {
  if (precisaInstalarParaPush()) return "precisa-instalar";
  if (!pushDoNavegador()) return "sem-suporte";
  const chave = await chavePublicaDoServidor();
  if (!chave) return "indisponivel";

  const permissao = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
  if (permissao !== "granted") return permissao === "denied" ? "recusado" : "desligado";

  const registro = await registroPush();
  const atual = await registro.pushManager.getSubscription();
  const inscricao =
    atual ??
    (await registro.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: bytesDaChave(chave),
    }));
  const ok = await gravarInscricao(inscricao, idioma);
  return ok ? "ligado" : "indisponivel";
}

export async function desligarPush(): Promise<void> {
  const inscricao = await inscricaoPushAtual();
  if (!inscricao) return;
  const endpoint = inscricao.endpoint;
  await inscricao.unsubscribe().catch(() => undefined);
  await fetch("/api/push", {
    method: "DELETE",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ endpoint }),
  }).catch(() => undefined);
}

export async function sincronizarPush(idioma: Idioma): Promise<void> {
  if (!pushDoNavegador() || Notification.permission !== "granted") return;
  const inscricao = await inscricaoPushAtual();
  if (!inscricao) return;
  await gravarInscricao(inscricao, idioma).catch(() => undefined);
}

export async function atualizarIdiomaDoPush(idioma: Idioma): Promise<void> {
  const inscricao = await inscricaoPushAtual();
  if (!inscricao) return;
  await fetch("/api/push", {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ endpoint: inscricao.endpoint, idioma }),
  }).catch(() => undefined);
}
