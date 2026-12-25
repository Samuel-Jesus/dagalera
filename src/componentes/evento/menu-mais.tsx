"use client";

import type { ReactNode } from "react";
import { CamadaAnimada } from "@/componentes/presenca-animada";
import { useIdioma } from "@/componentes/provedor-idioma";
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
  const { textos } = useIdioma();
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
        <span className="botao-opcoes-texto">{textos.opcoes}</span>
      </button>
      <CamadaAnimada aberto={aberto} className={`menu-dropdown${acima ? " acima" : ""}`} role="menu">
        {children}
      </CamadaAnimada>
    </div>
  );
}
