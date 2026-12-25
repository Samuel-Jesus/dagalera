"use client";

import Link from "next/link";
import { GavetaEvento } from "@/componentes/evento/gaveta-evento";
import type { TelaEvento } from "@/componentes/evento/telas";
import { IconeClay, TituloComIcone } from "@/componentes/icone-clay";
import { hrefWalkthrough } from "@/lib/walkthrough";

export function TelaMais({
  organizador,
  brincadeiras,
  eventoId,
  onIr,
  onFechar,
}: {
  organizador: boolean;
  brincadeiras: boolean;
  eventoId: string;
  onIr: (tela: TelaEvento) => void;
  onFechar: () => void;
}) {
  return (
    <GavetaEvento tituloId="titulo-mais" onFechar={onFechar} lado="base">
      <div className="aviso-evento-topo">
        <h2 className="titulo-secao" id="titulo-mais">
          <TituloComIcone icone="mais">Mais</TituloComIcone>
        </h2>
        <button
          className="botao-mini botao-fechar-aviso"
          type="button"
          aria-label="Fechar mais"
          onClick={onFechar}
        >
          <IconeClay nome="fechar" tamanho="sm" />
        </button>
      </div>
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
