"use client";

import Link from "next/link";
import { GavetaEvento, useFecharGaveta } from "@/componentes/evento/gaveta-evento";
import type { TelaEvento } from "@/componentes/evento/telas";
import { EscolhaIdioma } from "@/componentes/escolha-idioma";
import { InstalarApp } from "@/componentes/instalar-app";
import { IconeClay, TituloComIcone } from "@/componentes/icone-clay";
import { useIdioma } from "@/componentes/provedor-idioma";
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
  const { textos } = useIdioma();
  return (
    <GavetaEvento aberto={aberto} tituloId="titulo-mais" onFechar={onFechar} lado="base">
      <TopoMais />
      <div className="lista-mais">
        <Link href="/">
          <IconeClay nome="inicio" />
          {textos.meusEventos}
        </Link>
        {brincadeiras ? (
          <button type="button" onClick={() => onIr("brincadeiras")}>
            <IconeClay nome="brincadeiras" />
            {textos.brincadeiras}
          </button>
        ) : null}
        <button type="button" onClick={() => onIr("compartilhar")}>
          <IconeClay nome="compartilhar" />
          {textos.compartilhar}
        </button>
        {organizador ? (
          <button type="button" onClick={() => onIr("mensagens")}>
            <IconeClay nome="whatsapp" />
            {textos.mensagens}
          </button>
        ) : null}
        {organizador ? (
          <button type="button" onClick={() => onIr("ajustes")}>
            <IconeClay nome="ajustes" />
            {textos.ajustes}
          </button>
        ) : null}
        <button type="button" onClick={() => onIr("eu")}>
          <IconeClay nome="eu" />
          {textos.minhaParticipacao}
        </button>
        <Link className="lista-mais-apoio" href={hrefWalkthrough(`/e/${eventoId}`)}>
          <IconeClay nome="conhecer" tamanho="sm" />
          {textos.comoFunciona}
        </Link>
        <InstalarApp modo="mais" />
      </div>
      <EscolhaIdioma />
    </GavetaEvento>
  );
}

function TopoMais() {
  const fechar = useFecharGaveta();
  const { textos } = useIdioma();
  return (
    <div className="aviso-evento-topo">
      <h2 className="titulo-secao" id="titulo-mais">
        <TituloComIcone icone="mais">{textos.mais}</TituloComIcone>
      </h2>
      <button
        className="botao-mini botao-fechar-aviso"
        type="button"
        aria-label={textos.fecharMais}
        onClick={fechar}
      >
        <IconeClay nome="fechar" tamanho="sm" />
      </button>
    </div>
  );
}
