"use client";

import { useEffect, useState } from "react";
import type { EnviarAcao } from "@/componentes/evento/acoes";
import { type AcaoGestao } from "@/componentes/evento/telas";
import { CamposQuando, type CamposQuandoValor } from "@/componentes/campos-quando";
import { SeloStatusEvento } from "@/componentes/selo-status-evento";
import { TextoComIcone, TituloComIcone } from "@/componentes/icone-clay";
import { textoEventoFechado, type StatusEvento } from "@/lib/status-evento";
import { temAlgumaArea, type AreasEvento } from "@/lib/areas-evento";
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

  return (
    <section className="cartao bloco">
      <h2 className="titulo-secao">
        <TituloComIcone icone="ajustes">Ajustes do evento</TituloComIcone>
      </h2>
      <p className="status-evento-linha">
        <SeloStatusEvento status={dados.evento.status} />
      </p>
      {eventoAberto ? (
        <>
          <div className="criar-evento-opcoes">
            <p className="ajuda">Ligue o que este evento vai ter. O que estiver desligado some das telas.</p>
            {(
              [
                ["pessoas", "Pessoas"],
                ["compras", "Compras"],
                ["tarefas", "Tarefas"],
                ["brincadeiras", "Brincadeiras"],
                ["churrasco", "Churrasco"],
              ] as const
            ).map(([id, nome]) => (
              <label key={id} className="opcao">
                <input
                  type="checkbox"
                  checked={areas[id]}
                  onChange={(evento) => {
                    const ligada = evento.target.checked;
                    setAreas((atual) => {
                      const proxima = { ...atual, [id]: ligada };
                      if (id === "churrasco" && ligada) proxima.compras = true;
                      if (id === "compras" && !ligada) proxima.churrasco = false;
                      return proxima;
                    });
                  }}
                />
                <span>{nome}</span>
              </label>
            ))}
            <button
              className="botao botao-secundario"
              type="button"
              disabled={salvandoAreas}
              onClick={async () => {
                if (!temAlgumaArea(areas)) {
                  setAviso("Escolha pelo menos uma parte do evento.");
                  return;
                }
                setSalvandoAreas(true);
                try {
                  const ok = Boolean(await enviar(`/api/eventos/${eventoId}`, "PATCH", { areas }));
                  if (ok) setAviso("Partes do evento atualizadas.");
                } finally {
                  setSalvandoAreas(false);
                }
              }}
            >
              <TextoComIcone icone="salvar">{salvandoAreas ? "Salvando…" : "Salvar o que o evento tem"}</TextoComIcone>
            </button>
          </div>
          <form
            className="mini-form"
            onSubmit={async (evento) => {
              evento.preventDefault();
              setSalvandoNome(true);
              try {
                const ok = Boolean(await enviar(`/api/eventos/${eventoId}`, "PATCH", { nome: nomeEvento }));
                if (ok) setAviso("Nome do evento atualizado.");
              } finally {
                setSalvandoNome(false);
              }
            }}
          >
            <div className="campo">
              <label htmlFor="nome-evento">Nome do evento</label>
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
              <TextoComIcone icone="salvar">{salvandoNome ? "Salvando…" : "Salvar nome do evento"}</TextoComIcone>
            </button>
          </form>
          <form
            className="mini-form"
            onSubmit={async (evento) => {
              evento.preventDefault();
              setSalvandoQuando(true);
              try {
                const ok = Boolean(await enviar(`/api/eventos/${eventoId}`, "PATCH", quandoEvento));
                if (ok) setAviso("Data, horário e local atualizados.");
              } finally {
                setSalvandoQuando(false);
              }
            }}
          >
            <CamposQuando idPrefixo="evento" valor={quandoEvento} onChange={onQuandoEvento} />
            <button className="botao botao-secundario" type="submit" disabled={salvandoQuando}>
              <TextoComIcone icone="salvar">{salvandoQuando ? "Salvando…" : "Salvar quando e onde"}</TextoComIcone>
            </button>
          </form>
          <div className="acoes-status">
            <p className="ajuda">Mude o status conforme o evento anda.</p>
            {dados.evento.status !== "planejando" ? (
              <button
                className="botao botao-secundario"
                type="button"
                disabled={mudandoStatus}
                onClick={() => void mudarStatus("planejando", "O evento voltou para planejamento.")}
              >
                <TextoComIcone icone="reabrir">Marcar como planejando</TextoComIcone>
              </button>
            ) : null}
            {dados.evento.status !== "acontecendo" ? (
              <button
                className="botao"
                type="button"
                disabled={mudandoStatus}
                onClick={() => void mudarStatus("acontecendo", "O evento está acontecendo.")}
              >
                <TextoComIcone icone="feito">Marcar como acontecendo</TextoComIcone>
              </button>
            ) : null}
            {acaoGestao === "encerrar" ? (
              <>
                <p className="ajuda">O evento fica finalizado. As listas ficam só para consulta.</p>
                <button
                  className="botao"
                  type="button"
                  disabled={mudandoStatus}
                  onClick={() => void mudarStatus("finalizado", "O evento foi encerrado.")}
                >
                  <TextoComIcone icone="encerrar">{mudandoStatus ? "Encerrando…" : "Confirmar encerramento"}</TextoComIcone>
                </button>
                <button className="botao botao-secundario" type="button" onClick={() => onAcaoGestao(null)}>
                  Manter o evento aberto
                </button>
              </>
            ) : (
              <button className="botao botao-secundario" type="button" onClick={() => onAcaoGestao("encerrar")}>
                <TextoComIcone icone="encerrar">Encerrar evento</TextoComIcone>
              </button>
            )}
            {acaoGestao === "cancelar" ? (
              <>
                <p className="ajuda">O grupo vê que o evento foi cancelado. Dá para reabrir depois.</p>
                <button
                  className="botao"
                  type="button"
                  disabled={mudandoStatus}
                  onClick={() => void mudarStatus("cancelado", "O evento foi cancelado.")}
                >
                  <TextoComIcone icone="fechar">{mudandoStatus ? "Cancelando…" : "Confirmar cancelamento"}</TextoComIcone>
                </button>
                <button className="botao botao-secundario" type="button" onClick={() => onAcaoGestao(null)}>
                  Manter o evento
                </button>
              </>
            ) : (
              <button className="botao botao-secundario" type="button" onClick={() => onAcaoGestao("cancelar")}>
                <TextoComIcone icone="fechar">Cancelar evento</TextoComIcone>
              </button>
            )}
          </div>
        </>
      ) : (
        <div className="acoes-status">
          <p className="ajuda">{textoEventoFechado(dados.evento.status)} Reabra se ainda precisar organizar.</p>
          {acaoGestao === "reabrir" ? (
            <>
              <button
                className="botao"
                type="button"
                disabled={mudandoStatus}
                onClick={() => void mudarStatus("planejando", "O evento voltou para planejamento.")}
              >
                <TextoComIcone icone="reabrir">{mudandoStatus ? "Reabrindo…" : "Confirmar reabertura"}</TextoComIcone>
              </button>
              <button className="botao botao-secundario" type="button" onClick={() => onAcaoGestao(null)}>
                Manter encerrado
              </button>
            </>
          ) : (
            <button className="botao" type="button" onClick={() => onAcaoGestao("reabrir")}>
              <TextoComIcone icone="reabrir">Reabrir evento</TextoComIcone>
            </button>
          )}
        </div>
      )}
      <div className="acoes-status">
        {acaoGestao === "deletar" ? (
          <>
            <p className="ajuda">O evento some da lista de todo mundo. Isso não tem volta.</p>
            <button
              className="botao botao-perigo"
              type="button"
              disabled={deletando}
              onClick={() => {
                setDeletando(true);
                void onDeletar().finally(() => setDeletando(false));
              }}
            >
              <TextoComIcone icone="remover">{deletando ? "Deletando…" : "Confirmar exclusão"}</TextoComIcone>
            </button>
            <button className="botao botao-secundario" type="button" onClick={() => onAcaoGestao(null)}>
              Manter o evento
            </button>
          </>
        ) : (
          <button className="botao botao-perigo" type="button" onClick={() => onAcaoGestao("deletar")}>
            <TextoComIcone icone="remover">Deletar evento</TextoComIcone>
          </button>
        )}
      </div>
    </section>
  );
}
