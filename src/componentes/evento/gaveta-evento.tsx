"use client";

import { useEffect, type ReactNode } from "react";

export function GavetaEvento({
  tituloId,
  onFechar,
  lado = "topo",
  children,
}: {
  tituloId: string;
  onFechar: () => void;
  lado?: "topo" | "base";
  children: ReactNode;
}) {
  useEffect(() => {
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function fecharFora(evento: PointerEvent) {
      const alvo = evento.target as HTMLElement | null;
      if (alvo?.closest(".gaveta-evento") || alvo?.closest(".botao-aviso") || alvo?.closest(".botao-mais")) return;
      onFechar();
    }
    function tecla(evento: KeyboardEvent) {
      if (evento.key === "Escape") onFechar();
    }
    document.addEventListener("pointerdown", fecharFora);
    document.addEventListener("keydown", tecla);
    return () => {
      document.body.style.overflow = overflowAnterior;
      document.removeEventListener("pointerdown", fecharFora);
      document.removeEventListener("keydown", tecla);
    };
  }, [onFechar]);

  return (
    <>
      <div className="gaveta-evento-fundo" aria-hidden="true" />
      <section
        className={`cartao bloco aviso-evento gaveta-evento${lado === "base" ? " gaveta-mais" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
      >
        {children}
      </section>
    </>
  );
}
