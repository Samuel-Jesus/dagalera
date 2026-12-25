"use client";

import Link from "next/link";
import { GavetaEvento, useFecharGaveta } from "@/componentes/evento/gaveta-evento";
import type { TelaEvento } from "@/componentes/evento/telas";
import { IconeClay, TituloComIcone } from "@/componentes/icone-clay";
import { hrefWalkthrough } from "@/lib/walkthrough";

export function TelaMais({
  aberto,
  organizador,
  brincadeiras,
  eventoId,
  onIr,
  onFechar,
}: {
  aberto: boolean;
  organizador: boolean;
  brincadeiras: boolean;
  eventoId: string;
  onIr: (tela: TelaEvento) => void;
  onFechar: () => void;
}) {
  return (
    <GavetaEvento aberto={aberto} tituloId="titulo-mais" onFechar={onFechar} lado="base">
      <TopoMais />
      <div className="lista-mais">
        <Link href="/">
          <IconeClay nome="inicio" />
          Meus eventos
        </Link>
        {brincadeiras ? (
          <button type="button" onClick={() => onIr("brincadeiras")}>
            <IconeClay nome="brincadeiras" />
            Brincadeiras
          </button>
        ) : null}
        <button type="button" onClick={() => onIr("compartilhar")}>
          <IconeClay nome="compartilhar" />
          Compartilhar
        </button>
        {organizador ? (
          <button type="button" onClick={() => onIr("mensagens")}>
            <IconeClay nome="whatsapp" />
            Mensagens
          </button>
        ) : null}
        {organizador ? (
          <button type="button" onClick={() => onIr("ajustes")}>
            <IconeClay nome="ajustes" />
            Ajustes do evento
          </button>
        ) : null}
        <button type="button" onClick={() => onIr("eu")}>
          <IconeClay nome="eu" />
          Minha participação
        </button>
        <Link href={hrefWalkthrough(`/e/${eventoId}`)}>
          <IconeClay nome="conhecer" />
          Como funciona
        </Link>
      </div>
    </GavetaEvento>
  );
}

function TopoMais() {
  const fechar = useFecharGaveta();
  return (
    <div className="aviso-evento-topo">
      <h2 className="titulo-secao" id="titulo-mais">
        <TituloComIcone icone="mais">Mais</TituloComIcone>
      </h2>
      <button
        className="botao-mini botao-fechar-aviso"
        type="button"
        aria-label="Fechar mais"
        onClick={fechar}
      >
        <IconeClay nome="fechar" tamanho="sm" />
      </button>
    </div>
  );
}
