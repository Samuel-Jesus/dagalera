"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AvatarClay } from "@/componentes/avatar-clay";
import { telaComVoltar, type TelaEvento } from "@/componentes/evento/telas";
import { IconeClay } from "@/componentes/icone-clay";
import { useIdioma } from "@/componentes/provedor-idioma";
import { SeloStatusEvento } from "@/componentes/selo-status-evento";
import { partesData } from "@/lib/quando";
import type { EventoAberto } from "@/lib/tipos";

export function TopoEvento({
  dados,
  tela,
  avisoAberto,
  notificacoesAberto,
  euAberto,
  onAlternarRegras,
  onAbrirNotificacoes,
  onAbrirEu,
  onVoltar,
  gaveta,
}: {
  dados: EventoAberto;
  tela: TelaEvento;
  avisoAberto: boolean;
  notificacoesAberto: boolean;
  euAberto: boolean;
  onAlternarRegras: () => void;
  onAbrirNotificacoes: () => void;
  onAbrirEu: () => void;
  onVoltar: () => void;
  gaveta?: ReactNode;
}) {
  const { idioma, textos } = useIdioma();
  const naoLidas = (dados.notificacoes ?? []).filter((item) => !item.lida).length;
  const data = partesData(dados.evento.data, idioma);
  const hora = dados.evento.hora;
  const local = dados.evento.local;
  const temQuando = Boolean(data || hora || local);
  const topoRef = useRef<HTMLDivElement>(null);
  const tituloRef = useRef<HTMLElement>(null);
  const [tituloOculto, setTituloOculto] = useState(false);

  useLayoutEffect(() => {
    const topo = topoRef.current;
    const titulo = tituloRef.current;
    if (!topo || !titulo) return;
    const pagina = topo.closest(".pagina-app");
    if (!(pagina instanceof HTMLElement)) return;

    function medir() {
      if (!(pagina instanceof HTMLElement) || !topo) return;
      pagina.style.setProperty("--topo-fixo-altura", `${topo.offsetHeight}px`);
    }

    function atualizarTitulo() {
      if (!titulo || !topo) return;
      const encontrouTopo = titulo.getBoundingClientRect().top <= topo.getBoundingClientRect().bottom;
      setTituloOculto((atual) => (atual === encontrouTopo ? atual : encontrouTopo));
    }

    function aoRolar() {
      medir();
      atualizarTitulo();
    }

    medir();
    atualizarTitulo();
    const observador = new ResizeObserver(aoRolar);
    observador.observe(topo);
    observador.observe(titulo);
    window.addEventListener("scroll", atualizarTitulo, { passive: true });
    window.addEventListener("resize", aoRolar);
    return () => {
      observador.disconnect();
      window.removeEventListener("scroll", atualizarTitulo);
      window.removeEventListener("resize", aoRolar);
      if (pagina instanceof HTMLElement) pagina.style.removeProperty("--topo-fixo-altura");
    };
  }, [tela, temQuando, hora, local, dados.eu.nome, dados.evento.nome, dados.evento.status]);

  return (
    <>
      <div className="topo-fixo" ref={topoRef}>
        <div className="topo-marca">
          <p className="marca marca-discreta">
            <IconeClay nome="festa" tamanho="sm" />
            {textos.marca}
          </p>
          <button
            className={`quem-sou${euAberto ? " aberto" : ""}`}
            type="button"
            aria-label={textos.abrirVoce}
            aria-expanded={euAberto}
            aria-haspopup="dialog"
            onClick={onAbrirEu}
          >
            <AvatarClay id={dados.eu.id} nome={dados.eu.nome} tamanho="sm" />
            <span>{dados.eu.nome}</span>
          </button>
        </div>

        <div
          className={`topo-barra${temQuando ? "" : " topo-barra-sem-data"}${telaComVoltar(tela) ? " topo-barra-interna" : ""
            }`}
        >
          <div className="topo-navegacao">
            {telaComVoltar(tela) ? (
              <button className="voltar-tela" type="button" onClick={onVoltar}>
                <IconeClay nome="voltar" tamanho="sm" />
                {textos.voltar}
              </button>
            ) : null}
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
                    {hora ? <p className="quando-evento-hora">{textos.horaAs(hora)}</p> : null}
                    {local ? <p className="quando-evento-local">{local}</p> : null}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
          <div className="topo-icones">
            {dados.organizador || dados.aviso ? (
              <button
                className={`botao-aviso${avisoAberto ? " aberto" : ""}`}
                type="button"
                aria-expanded={avisoAberto}
                aria-label={textos.regrasEvento}
                onClick={onAlternarRegras}
              >
                <IconeClay nome="aviso" tamanho="sm" />
              </button>
            ) : null}
            <button
              className={`botao-aviso botao-notificacoes${notificacoesAberto ? " aberto" : ""}`}
              type="button"
              aria-expanded={notificacoesAberto}
              aria-label={naoLidas ? textos.notificacoesNovas(naoLidas) : textos.notificacoes}
              onClick={onAbrirNotificacoes}
            >
              <IconeClay nome="notificacao" tamanho="sm" />
              {naoLidas ? <span className="selo-notificacao">{naoLidas > 9 ? "9+" : naoLidas}</span> : null}
            </button>
            {gaveta}
          </div>
        </div>
      </div>
      <div className="topo-fixo-espaco" aria-hidden="true" />

      <header className={`topo-app${tituloOculto ? " topo-app-oculto" : ""}`} ref={tituloRef}>
        <div className="topo-identidade">
          <div className="topo-titulo-linha">
            <h1>{dados.evento.nome}</h1>
            <SeloStatusEvento status={dados.evento.status} />
          </div>
        </div>
      </header>
    </>
  );
}
