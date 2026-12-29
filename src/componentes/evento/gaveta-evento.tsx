"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { usePresencaAnimada } from "@/componentes/presenca-animada";

const FecharGaveta = createContext<(() => void) | null>(null);

const SELETOR_FOCO =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function focaveisDaGaveta(painel: HTMLElement) {
  return [...painel.querySelectorAll<HTMLElement>(SELETOR_FOCO)].filter(
    (elemento) => !elemento.closest("[inert]") && elemento.getAttribute("aria-hidden") !== "true",
  );
}

export function useFecharGaveta() {
  const fechar = useContext(FecharGaveta);
  if (!fechar) throw new Error("A gaveta precisa estar aberta para fechar.");
  return fechar;
}

export function GavetaEvento({
  aberto = true,
  tituloId,
  onFechar,
  lado = "topo",
  className,
  ancora,
  acompanharTeclado = false,
  children,
}: {
  aberto?: boolean;
  tituloId: string;
  onFechar: () => void;
  lado?: "topo" | "base" | "folha-topo";
  className?: string;
  ancora?: string;
  acompanharTeclado?: boolean;
  children: ReactNode;
}) {
  const { montado, saindo } = usePresencaAnimada(aberto);
  const painelRef = useRef<HTMLElement>(null);
  const pedirFechar = useCallback(() => {
    onFechar();
  }, [onFechar]);

  useLayoutEffect(() => {
    if (!montado || lado !== "topo") return;
    const painel = painelRef.current;
    if (!painel) return;

    function posicionar() {
      if (!painel) return;
      const grupo = painel.closest(".topo-icones");
      if (!(grupo instanceof HTMLElement)) return;
      const botao = ancora ? grupo.querySelector(ancora) : null;
      if (!(botao instanceof HTMLElement)) {
        painel.style.right = "";
        painel.style.transformOrigin = "";
        return;
      }

      const grupoRect = grupo.getBoundingClientRect();
      const botaoRect = botao.getBoundingClientRect();
      const margem = 8;
      const largura = painel.offsetWidth;
      let direita = grupoRect.right - botaoRect.right;
      let esquerda = grupoRect.right - direita - largura;
      if (esquerda < margem) {
        direita = grupoRect.right - margem - largura;
        esquerda = margem;
      }
      const direitaMaxima = grupoRect.right - (window.innerWidth - margem);
      if (direita < direitaMaxima) direita = direitaMaxima;
      esquerda = grupoRect.right - direita - largura;
      painel.style.right = `${direita}px`;
      const origemX = botaoRect.left + botaoRect.width / 2 - esquerda;
      painel.style.transformOrigin = `${Math.max(0, origemX)}px top`;
    }

    posicionar();
    window.addEventListener("resize", posicionar);
    return () => window.removeEventListener("resize", posicionar);
  }, [ancora, lado, montado]);

  useLayoutEffect(() => {
    if (!montado || !acompanharTeclado) return;
    const painel = painelRef.current;
    if (!painel) return;

    function posicionar() {
      if (!painel) return;
      const vista = window.visualViewport;
      const alturaJanela = window.innerHeight;
      const alturaVisivel = vista?.height ?? alturaJanela;
      const topoVisivel = vista?.offsetTop ?? 0;
      const bruto = Math.max(0, Math.round(alturaJanela - topoVisivel - alturaVisivel));
      const teclado = bruto > 80 ? bruto : 0;
      if (lado !== "folha-topo") painel.style.bottom = teclado > 0 ? `${teclado}px` : "0px";
      painel.style.maxHeight = `${Math.max(180, Math.round(alturaVisivel - 12))}px`;
      if (teclado > 0) painel.dataset.tecladoAberto = "sim";
      else delete painel.dataset.tecladoAberto;
    }

    posicionar();
    window.visualViewport?.addEventListener("resize", posicionar);
    window.visualViewport?.addEventListener("scroll", posicionar);
    window.addEventListener("resize", posicionar);
    window.addEventListener("focusin", posicionar);
    return () => {
      window.visualViewport?.removeEventListener("resize", posicionar);
      window.visualViewport?.removeEventListener("scroll", posicionar);
      window.removeEventListener("resize", posicionar);
      window.removeEventListener("focusin", posicionar);
      painel.style.bottom = "";
      painel.style.maxHeight = "";
      delete painel.dataset.tecladoAberto;
    };
  }, [acompanharTeclado, lado, montado]);

  useEffect(() => {
    if (!montado) return;
    const atual = Number(document.body.dataset.gavetas ?? "0") + 1;
    document.body.dataset.gavetas = String(atual);
    document.body.style.overflow = "hidden";
    return () => {
      const resto = Number(document.body.dataset.gavetas ?? "1") - 1;
      if (resto <= 0) {
        delete document.body.dataset.gavetas;
        document.body.style.overflow = "";
      } else {
        document.body.dataset.gavetas = String(resto);
      }
    };
  }, [montado]);

  useEffect(() => {
    if (!montado || saindo) return;
    const painel = painelRef.current;
    if (!painel) return;
    const anterior = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const quadro = window.requestAnimationFrame(() => {
      if (painel.contains(document.activeElement)) return;
      const marcado = painel.querySelector<HTMLElement>("[autofocus]");
      const alvo = marcado ?? focaveisDaGaveta(painel)[0] ?? painel;
      alvo.focus();
    });

    function prenderFoco(evento: KeyboardEvent) {
      if (evento.key !== "Tab") return;
      const paineis = document.querySelectorAll(".gaveta-evento:not(.saindo)");
      if (paineis[paineis.length - 1] !== painel) return;
      const lista = focaveisDaGaveta(painel);
      if (lista.length === 0) {
        evento.preventDefault();
        painel.focus();
        return;
      }
      const primeiro = lista[0];
      const ultimo = lista[lista.length - 1];
      const ativo = document.activeElement;
      const dentro = ativo === painel || (ativo instanceof Node && painel.contains(ativo));
      if (!dentro) {
        evento.preventDefault();
        (evento.shiftKey ? ultimo : primeiro).focus();
        return;
      }
      if (evento.shiftKey && (ativo === primeiro || ativo === painel)) {
        evento.preventDefault();
        ultimo.focus();
      } else if (!evento.shiftKey && ativo === ultimo) {
        evento.preventDefault();
        primeiro.focus();
      }
    }

    document.addEventListener("keydown", prenderFoco);
    return () => {
      window.cancelAnimationFrame(quadro);
      document.removeEventListener("keydown", prenderFoco);
      if (anterior && document.contains(anterior)) anterior.focus();
    };
  }, [montado, saindo]);

  useEffect(() => {
    if (!montado || saindo) return;
    function fecharFora(evento: PointerEvent) {
      const alvo = evento.target as HTMLElement | null;
      if (
        alvo?.closest(".gaveta-evento") ||
        alvo?.closest(".botao-aviso") ||
        alvo?.closest(".botao-mais") ||
        alvo?.closest(".quem-sou") ||
        alvo?.closest('.botao-abre-gaveta[aria-expanded="true"]')
      ) {
        return;
      }
      pedirFechar();
    }
    function tecla(evento: KeyboardEvent) {
      if (evento.key !== "Escape") return;
      const paineis = document.querySelectorAll(".gaveta-evento:not(.saindo)");
      if (paineis.length > 1 && painelRef.current !== paineis[paineis.length - 1]) return;
      pedirFechar();
    }
    document.addEventListener("pointerdown", fecharFora);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("pointerdown", fecharFora);
      document.removeEventListener("keydown", tecla);
    };
  }, [montado, pedirFechar, saindo]);

  if (!montado) return null;

  const camada = (
    <FecharGaveta.Provider value={pedirFechar}>
      <div
        className={`gaveta-evento-fundo${lado === "folha-topo" ? " folha-topo-fundo" : ""}${lado === "base" && acompanharTeclado ? " folha-formulario-fundo" : ""}${saindo ? " saindo" : ""}`}
        aria-hidden="true"
      />
      <section
        ref={painelRef}
        className={`cartao bloco aviso-evento gaveta-evento${lado === "base" && !acompanharTeclado ? " gaveta-mais" : ""}${lado === "folha-topo" ? " folha-topo" : ""}${className ? ` ${className}` : ""}${saindo ? " saindo" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        tabIndex={-1}
      >
        <div className="gaveta-evento-corpo">{children}</div>
      </section>
    </FecharGaveta.Provider>
  );

  if ((lado === "base" || lado === "folha-topo") && typeof document !== "undefined") {
    return createPortal(camada, document.body);
  }

  return camada;
}
