"use client";

import { useEffect, useState } from "react";
import type { EnviarAcao } from "@/componentes/evento/acoes";
import { type AcaoGestao } from "@/componentes/evento/telas";
import { CamposQuando, type CamposQuandoValor } from "@/componentes/campos-quando";
import { SeloStatusEvento } from "@/componentes/selo-status-evento";
import { useIdioma } from "@/componentes/provedor-idioma";
import { TextoComIcone, TituloComIcone } from "@/componentes/icone-clay";
import { type StatusEvento } from "@/lib/status-evento";
import { temAlgumaArea, type AreasEvento } from "@/lib/areas-evento";
import { textoEventoFechadoIdioma } from "@/lib/textos";
import type { EventoAberto } from "@/lib/tipos";

export function TelaAjustes({
  dados,
  eventoId,
  eventoAberto,
  nomeEvento,
  quandoEvento,
  acaoGestao,
  onNomeEvento,
  onQuandoEvento,
  onAcaoGestao,
  enviar,
  setAviso,
  onMudarStatus,
  onDeletar,
}: {
  dados: EventoAberto;
  eventoId: string;
  eventoAberto: boolean;
  enviando: boolean;
  nomeEvento: string;
  quandoEvento: CamposQuandoValor;
  acaoGestao: AcaoGestao;
  onNomeEvento: (valor: string) => void;
  onQuandoEvento: (valor: CamposQuandoValor) => void;
  onAcaoGestao: (valor: AcaoGestao) => void;
  enviar: EnviarAcao;
  setAviso: (valor: string) => void;
  onMudarStatus: (status: StatusEvento, mensagem: string) => Promise<void>;
  onDeletar: () => Promise<void>;
}) {
  const { idioma, textos } = useIdioma();
  const [salvandoNome, setSalvandoNome] = useState(false);
  const [salvandoQuando, setSalvandoQuando] = useState(false);
  const [mudandoStatus, setMudandoStatus] = useState(false);
  const [deletando, setDeletando] = useState(false);
  const [areas, setAreas] = useState<AreasEvento>(dados.areas);
  const [salvandoAreas, setSalvandoAreas] = useState(false);

  useEffect(() => {
    setAreas(dados.areas);
  }, [dados.areas]);

  async function mudarStatus(status: StatusEvento, mensagem: string) {
    setMudandoStatus(true);
    try {
      await onMudarStatus(status, mensagem);
    } finally {
      setMudandoStatus(false);
    }
  }

  const areasRotulo: { id: keyof AreasEvento; nome: string }[] = [
    { id: "pessoas", nome: textos.pessoas },
    { id: "compras", nome: textos.compras },
    { id: "tarefas", nome: textos.tarefas },
    { id: "brincadeiras", nome: textos.brincadeiras },
    { id: "churrasco", nome: textos.churrasco },
  ];

  return (
    <section className="cartao bloco">
      <h2 className="titulo-secao">
        <TituloComIcone icone="ajustes">{textos.ajustes}</TituloComIcone>
      </h2>
      <p className="status-evento-linha">
        <SeloStatusEvento status={dados.evento.status} />
      </p>
      {eventoAberto ? (
        <>
          <div className="criar-evento-opcoes">
            <p className="ajuda">{textos.ligueAreas}</p>
            {areasRotulo.map((area) => (
              <label key={area.id} className="opcao">
                <input
                  type="checkbox"
                  checked={areas[area.id]}
                  onChange={(evento) => {
                    const ligada = evento.target.checked;
                    setAreas((atual) => {
                      const proxima = { ...atual, [area.id]: ligada };
                      if (area.id === "churrasco" && ligada) proxima.compras = true;
                      if (area.id === "compras" && !ligada) proxima.churrasco = false;
                      return proxima;
                    });
                  }}
                />
                <span>{area.nome}</span>
              </label>
            ))}
            <button
              className="botao botao-secundario"
              type="button"
              disabled={salvandoAreas}
              onClick={async () => {
                if (!temAlgumaArea(areas)) {
                  setAviso(textos.escolhaParte);
                  return;
                }
                setSalvandoAreas(true);
                try {
                  const ok = Boolean(await enviar(`/api/eventos/${eventoId}`, "PATCH", { areas }));
                  if (ok) setAviso(textos.partesAtualizadas);
                } finally {
                  setSalvandoAreas(false);
                }
              }}
            >
              <TextoComIcone icone="salvar">{salvandoAreas ? textos.salvando : textos.salvarOQueTem}</TextoComIcone>
            </button>
          </div>
          <form
            className="mini-form"
            onSubmit={async (evento) => {
              evento.preventDefault();
              setSalvandoNome(true);
              try {
                const ok = Boolean(await enviar(`/api/eventos/${eventoId}`, "PATCH", { nome: nomeEvento }));
                if (ok) setAviso(textos.nomeEventoAtualizado);
              } finally {
                setSalvandoNome(false);
              }
            }}
          >
            <div className="campo">
              <label htmlFor="nome-evento">{textos.nomeEvento}</label>
              <input
                id="nome-evento"
                type="text"
                value={nomeEvento}
                onChange={(evento) => onNomeEvento(evento.target.value)}
                required
                maxLength={80}
              />
            </div>
            <button className="botao botao-secundario" type="submit" disabled={salvandoNome}>
              <TextoComIcone icone="salvar">{salvandoNome ? textos.salvando : textos.salvarNomeEvento}</TextoComIcone>
            </button>
          </form>
          <form
            className="mini-form"
            onSubmit={async (evento) => {
              evento.preventDefault();
              setSalvandoQuando(true);
              try {
                const ok = Boolean(await enviar(`/api/eventos/${eventoId}`, "PATCH", quandoEvento));
                if (ok) setAviso(textos.quandoAtualizado);
              } finally {
                setSalvandoQuando(false);
              }
            }}
          >
            <CamposQuando idPrefixo="evento" valor={quandoEvento} onChange={onQuandoEvento} />
            <button className="botao botao-secundario" type="submit" disabled={salvandoQuando}>
              <TextoComIcone icone="salvar">{salvandoQuando ? textos.salvando : textos.salvarQuando}</TextoComIcone>
            </button>
          </form>
          <div className="acoes-status">
            <p className="ajuda">{textos.mudeStatus}</p>
            {dados.evento.status !== "planejando" ? (
              <button
                className="botao botao-secundario"
                type="button"
                disabled={mudandoStatus}
                onClick={() => void mudarStatus("planejando", textos.avisoPlanejando)}
              >
                <TextoComIcone icone="reabrir">{textos.marcarPlanejando}</TextoComIcone>
              </button>
            ) : null}
            {dados.evento.status !== "acontecendo" ? (
              <button
                className="botao"
                type="button"
                disabled={mudandoStatus}
                onClick={() => void mudarStatus("acontecendo", textos.avisoAcontecendo)}
              >
                <TextoComIcone icone="feito">{textos.marcarAcontecendo}</TextoComIcone>
              </button>
            ) : null}
            {acaoGestao === "encerrar" ? (
              <>
                <p className="ajuda">{textos.eventoFinalizadoAjuda}</p>
                <button
                  className="botao"
                  type="button"
                  disabled={mudandoStatus}
                  onClick={() => void mudarStatus("finalizado", textos.avisoFinalizado)}
                >
                  <TextoComIcone icone="encerrar">{mudandoStatus ? textos.encerrando : textos.confirmarEncerramento}</TextoComIcone>
                </button>
                <button className="botao botao-secundario" type="button" onClick={() => onAcaoGestao(null)}>
                  {textos.manterAberto}
                </button>
              </>
            ) : (
              <button className="botao botao-secundario" type="button" onClick={() => onAcaoGestao("encerrar")}>
                <TextoComIcone icone="encerrar">{textos.encerrarEvento}</TextoComIcone>
              </button>
            )}
            {acaoGestao === "cancelar" ? (
              <>
                <p className="ajuda">{textos.eventoCanceladoAjuda}</p>
                <button
                  className="botao"
                  type="button"
                  disabled={mudandoStatus}
                  onClick={() => void mudarStatus("cancelado", textos.avisoCancelado)}
                >
                  <TextoComIcone icone="fechar">{mudandoStatus ? textos.cancelando : textos.confirmarCancelamento}</TextoComIcone>
                </button>
                <button className="botao botao-secundario" type="button" onClick={() => onAcaoGestao(null)}>
                  {textos.manterEvento}
                </button>
              </>
            ) : (
              <button className="botao botao-secundario" type="button" onClick={() => onAcaoGestao("cancelar")}>
                <TextoComIcone icone="fechar">{textos.cancelarEvento}</TextoComIcone>
              </button>
            )}
          </div>
        </>
      ) : (
        <div className="acoes-status">
          <p className="ajuda">
            {textoEventoFechadoIdioma(dados.evento.status, idioma)} {textos.reabraSePrecisar}
          </p>
          {acaoGestao === "reabrir" ? (
            <>
              <button
                className="botao"
                type="button"
                disabled={mudandoStatus}
                onClick={() => void mudarStatus("planejando", textos.avisoPlanejando)}
              >
                <TextoComIcone icone="reabrir">{mudandoStatus ? textos.reabrindo : textos.confirmarReabertura}</TextoComIcone>
              </button>
              <button className="botao botao-secundario" type="button" onClick={() => onAcaoGestao(null)}>
                {textos.manterEncerrado}
              </button>
            </>
          ) : (
            <button className="botao" type="button" onClick={() => onAcaoGestao("reabrir")}>
              <TextoComIcone icone="reabrir">{textos.reabrirEvento}</TextoComIcone>
            </button>
          )}
        </div>
      )}
      <div className="acoes-status">
        {acaoGestao === "deletar" ? (
          <>
            <p className="ajuda">{textos.eventoSome}</p>
            <button
              className="botao botao-perigo"
              type="button"
              disabled={deletando}
              onClick={() => {
                setDeletando(true);
                void onDeletar().finally(() => setDeletando(false));
              }}
            >
              <TextoComIcone icone="remover">{deletando ? textos.deletando : textos.confirmarExclusao}</TextoComIcone>
            </button>
            <button className="botao botao-secundario" type="button" onClick={() => onAcaoGestao(null)}>
              {textos.manterEvento}
            </button>
          </>
        ) : (
          <button className="botao botao-perigo" type="button" onClick={() => onAcaoGestao("deletar")}>
            <TextoComIcone icone="remover">{textos.deletarEvento}</TextoComIcone>
          </button>
        )}
      </div>
    </section>
  );
}
