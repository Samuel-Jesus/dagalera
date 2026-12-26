"use client";

import { createContext, useCallback, useContext, useEffect, type ReactNode } from "react";
import { usePresencaAnimada } from "@/componentes/presenca-animada";

const FecharGaveta = createContext<(() => void) | null>(null);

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
  children,
}: {
  aberto?: boolean;
  tituloId: string;
  onFechar: () => void;
  lado?: "topo" | "base";
  className?: string;
  children: ReactNode;
}) {
  const { montado, saindo } = usePresencaAnimada(aberto);
  const pedirFechar = useCallback(() => {
    onFechar();
  }, [onFechar]);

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
    function fecharFora(evento: PointerEvent) {
      const alvo = evento.target as HTMLElement | null;
      if (alvo?.closest(".gaveta-evento") || alvo?.closest(".botao-aviso") || alvo?.closest(".botao-mais")) return;
      pedirFechar();
    }
    function tecla(evento: KeyboardEvent) {
      if (evento.key === "Escape") pedirFechar();
    }
    document.addEventListener("pointerdown", fecharFora);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("pointerdown", fecharFora);
      document.removeEventListener("keydown", tecla);
    };
  }, [montado, pedirFechar, saindo]);

  if (!montado) return null;

  return (
    <FecharGaveta.Provider value={pedirFechar}>
      <div className={`gaveta-evento-fundo${saindo ? " saindo" : ""}`} aria-hidden="true" />
      <section
        className={`cartao bloco aviso-evento gaveta-evento${lado === "base" ? " gaveta-mais" : ""}${className ? ` ${className}` : ""}${saindo ? " saindo" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
      >
        <div className="gaveta-evento-corpo">{children}</div>
      </section>
    </FecharGaveta.Provider>
  );
}
