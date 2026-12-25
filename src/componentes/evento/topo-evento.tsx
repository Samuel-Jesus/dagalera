"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { AvatarClay } from "@/componentes/avatar-clay";
import { telaComVoltar, type TelaEvento } from "@/componentes/evento/telas";
import { IconeClay } from "@/componentes/icone-clay";
import { SeloStatusEvento } from "@/componentes/selo-status-evento";
import { partesData } from "@/lib/quando";
import type { EventoAberto } from "@/lib/tipos";

export function TopoEvento({
  dados,
  tela,
  avisoAberto,
  notificacoesAberto,
  onAlternarRegras,
  onAbrirNotificacoes,
  onVoltar,
  gaveta,
}: {
  dados: EventoAberto;
  tela: TelaEvento;
  avisoAberto: boolean;
  notificacoesAberto: boolean;
  onAlternarRegras: () => void;
  onAbrirNotificacoes: () => void;
  onVoltar: () => void;
  gaveta?: ReactNode;
}) {
  const naoLidas = (dados.notificacoes ?? []).filter((item) => !item.lida).length;
  const data = partesData(dados.evento.data);
  const hora = dados.evento.hora;
  const local = dados.evento.local;
  const temQuando = Boolean(data || hora || local);

  return (
    <header className="topo-app">
      <div
        className={`topo-barra${temQuando ? "" : " topo-barra-sem-data"}${
          telaComVoltar(tela) ? " topo-barra-interna" : ""
        }`}
      >
        <div className="topo-navegacao">
          <Link className="voltar-tela" href="/">
            <IconeClay nome="inicio" tamanho="sm" />
            Meus eventos
          </Link>
          {telaComVoltar(tela) ? (
            <button className="voltar-tela" type="button" onClick={onVoltar}>
              <IconeClay nome="voltar" tamanho="sm" />
              Voltar
            </button>
          ) : null}
        </div>
        {temQuando ? (
          <div className="quando-evento">
            {data ? (
              <span className="mostrador-data">
                <span className="mostrador-data-mes">{data.mes}</span>
                <span className="mostrador-data-dia">{data.dia}</span>
                <span className="mostrador-data-ano">{data.ano}</span>
              </span>
            ) : (
              <IconeClay nome="calendario" tamanho="sm" />
            )}
            {hora || local ? (
              <div className="quando-evento-apoio">
                {hora ? <p className="quando-evento-hora">às {hora}</p> : null}
                {local ? <p className="quando-evento-local">{local}</p> : null}
              </div>
            ) : null}
          </div>
        ) : null}
        <div className="topo-icones">
          {dados.organizador || dados.aviso ? (
            <button
              className={`botao-aviso${avisoAberto ? " aberto" : ""}`}
              type="button"
              aria-expanded={avisoAberto}
              aria-label="Regras do evento"
              onClick={onAlternarRegras}
            >
              <IconeClay nome="aviso" tamanho="sm" />
            </button>
          ) : null}
          <button
            className={`botao-aviso botao-notificacoes${notificacoesAberto ? " aberto" : ""}`}
            type="button"
            aria-expanded={notificacoesAberto}
            aria-label={naoLidas ? `Notificações, ${naoLidas} novas` : "Notificações"}
            onClick={onAbrirNotificacoes}
          >
            <IconeClay nome="notificacao" tamanho="sm" />
            {naoLidas ? <span className="selo-notificacao">{naoLidas > 9 ? "9+" : naoLidas}</span> : null}
          </button>
          {gaveta}
        </div>
      </div>

      <div className="topo-identidade">
        <div className="topo-titulo-linha">
          <h1>{dados.evento.nome}</h1>
          <SeloStatusEvento status={dados.evento.status} />
        </div>
        {tela === "inicio" ? (
          <p className="quem-sou">
            <AvatarClay id={dados.eu.id} nome={dados.eu.nome} tamanho="sm" />
            Você · {dados.eu.nome}
          </p>
        ) : null}
      </div>
    </header>
  );
}
