"use client";

import type { ReactNode } from "react";
import { IconeClay } from "@/componentes/icone-clay";

export function MenuMais({
  aberto,
  acima,
  rotulo,
  onToggle,
  children,
}: {
  aberto: boolean;
  acima: boolean;
  rotulo: string;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div className="menu-opcoes">
      <button
        className={`botao-mini botao-opcoes-rotulo${aberto ? " aberta" : ""}`}
        type="button"
        aria-expanded={aberto}
        aria-haspopup="menu"
        aria-label={rotulo}
        onClick={onToggle}
      >
        <IconeClay nome="mais" tamanho="sm" />
        <span className="botao-opcoes-texto">Opções</span>
      </button>
      {aberto ? (
        <div className={`menu-dropdown${acima ? " acima" : ""}`} role="menu">
          {children}
        </div>
      ) : null}
    </div>
  );
}
