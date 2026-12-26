export type PedidoInstalar = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type Ouvinte = () => void;

let pedido: PedidoInstalar | null = null;
let iniciado = false;
let instaladoNestaSessao = false;
const ouvintes = new Set<Ouvinte>();

function avisar() {
  for (const ouvinte of ouvintes) ouvinte();
}

export function appJaInstalado() {
  if (typeof window === "undefined") return false;
  const standalone = window.matchMedia("(display-mode: standalone)").matches;
  const iosStandalone =
    "standalone" in window.navigator &&
    Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
  return instaladoNestaSessao || standalone || iosStandalone;
}

export function aparelhoIos() {
  if (typeof window === "undefined") return false;
  const agente = window.navigator.userAgent;
  const iphone = /iphone|ipad|ipod/i.test(agente);
  const ipadOs = window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1;
  return iphone || ipadOs;
}

export function pedidoInstalarAtual() {
  return pedido;
}

export function ouvirInstalacao(ouvinte: Ouvinte) {
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}

export function iniciarPwa() {
  if (typeof window === "undefined" || iniciado) return;
  iniciado = true;

  window.addEventListener("beforeinstallprompt", (evento) => {
    evento.preventDefault();
    pedido = evento as PedidoInstalar;
    avisar();
  });

  window.addEventListener("appinstalled", () => {
    pedido = null;
    instaladoNestaSessao = true;
    avisar();
  });

  window.matchMedia("(display-mode: standalone)").addEventListener("change", avisar);

  if ("serviceWorker" in navigator) {
    void navigator.serviceWorker.register("/sw.js");
  }
}

export async function pedirInstalacao() {
  if (!pedido) return "indisponivel" as const;
  const atual = pedido;
  pedido = null;
  avisar();
  await atual.prompt();
  const escolha = await atual.userChoice;
  return escolha.outcome;
}
