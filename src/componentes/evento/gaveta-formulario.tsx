"use client";

import type { ReactNode } from "react";
import { GavetaEvento, useFecharGaveta } from "@/componentes/evento/gaveta-evento";
import { IconeClay, TituloComIcone, type NomeIconeClay } from "@/componentes/icone-clay";
import { useIdioma } from "@/componentes/provedor-idioma";

export function GavetaFormulario({
  aberto,
  tituloId,
  titulo,
  icone,
  onFechar,
  children,
}: {
  aberto: boolean;
  tituloId: string;
  titulo: string;
  icone: NomeIconeClay;
  onFechar: () => void;
  children: ReactNode;
}) {
  return (
    <GavetaEvento
      aberto={aberto}
      tituloId={tituloId}
      onFechar={onFechar}
      lado="base"
      className="folha-formulario"
      acompanharTeclado
    >
      <div className="folha-formulario-alca" aria-hidden="true" />
      <TopoFormulario tituloId={tituloId} titulo={titulo} icone={icone} />
      {children}
    </GavetaEvento>
  );
}

function TopoFormulario({
  tituloId,
  titulo,
  icone,
}: {
  tituloId: string;
  titulo: string;
  icone: NomeIconeClay;
}) {
  const fechar = useFecharGaveta();
  const { textos } = useIdioma();
  return (
    <div className="aviso-evento-topo">
      <h2 className="titulo-secao" id={tituloId}>
        <TituloComIcone icone={icone}>{titulo}</TituloComIcone>
      </h2>
      <button
        className="botao-mini botao-fechar-aviso"
        type="button"
        aria-label={textos.fecharFormulario}
        onClick={fechar}
      >
        <IconeClay nome="fechar" tamanho="sm" />
      </button>
    </div>
  );
}
