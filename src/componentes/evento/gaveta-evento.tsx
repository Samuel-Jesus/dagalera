"use client";

import { useEffect, type ReactNode } from "react";

export function GavetaEvento({
  tituloId,
  onFechar,
  children,
}: {
  tituloId: string;
  onFechar: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    function fecharFora(evento: MouseEvent) {
      const alvo = evento.target as HTMLElement | null;
      if (alvo?.closest(".gaveta-evento") || alvo?.closest(".botao-aviso")) return;
      onFechar();
    }
    function tecla(evento: KeyboardEvent) {
      if (evento.key === "Escape") onFechar();
    }
    document.addEventListener("mousedown", fecharFora);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("mousedown", fecharFora);
      document.removeEventListener("keydown", tecla);
    };
  }, [onFechar]);

  return (
    <>
      <div className="gaveta-evento-fundo" aria-hidden="true" />
      <section className="cartao bloco aviso-evento gaveta-evento" role="dialog" aria-labelledby={tituloId}>
        {children}
      </section>
    </>
  );
}
