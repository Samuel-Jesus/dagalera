"use client";

import type { EnviarAcao } from "@/componentes/evento/acoes";
import { type AcaoGestao } from "@/componentes/evento/telas";
import { CamposQuando, type CamposQuandoValor } from "@/componentes/campos-quando";
import { SeloStatusEvento } from "@/componentes/selo-status-evento";
import { TextoComIcone, TituloComIcone } from "@/componentes/icone-clay";
import { textoEventoFechado, type StatusEvento } from "@/lib/status-evento";
import type { EventoAberto } from "@/lib/tipos";

export function TelaAjustes({
  dados,
  eventoId,
  eventoAberto,
  enviando,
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
  onMudarStatus: (status: StatusEvento, mensagem: string) => void;
  onDeletar: () => void;
}) {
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
          <form
            className="mini-form"
            onSubmit={async (evento) => {
              evento.preventDefault();
              const ok = Boolean(await enviar(`/api/eventos/${eventoId}`, "PATCH", { nome: nomeEvento }));
              if (ok) setAviso("Nome do evento atualizado.");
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
            <button className="botao botao-secundario" type="submit" disabled={enviando}>
              <TextoComIcone icone="salvar">Salvar nome do evento</TextoComIcone>
            </button>
          </form>
          <form
            className="mini-form"
            onSubmit={async (evento) => {
              evento.preventDefault();
              const ok = Boolean(await enviar(`/api/eventos/${eventoId}`, "PATCH", quandoEvento));
              if (ok) setAviso("Data, horário e local atualizados.");
            }}
          >
            <CamposQuando idPrefixo="evento" valor={quandoEvento} onChange={onQuandoEvento} />
            <button className="botao botao-secundario" type="submit" disabled={enviando}>
              <TextoComIcone icone="salvar">Salvar quando e onde</TextoComIcone>
            </button>
          </form>
          <div className="acoes-status">
            <p className="ajuda">Mude o status conforme o evento anda.</p>
            {dados.evento.status !== "planejando" ? (
              <button
                className="botao botao-secundario"
                type="button"
                disabled={enviando}
                onClick={() => onMudarStatus("planejando", "O evento voltou para planejamento.")}
              >
                <TextoComIcone icone="reabrir">Marcar como planejando</TextoComIcone>
              </button>
            ) : null}
            {dados.evento.status !== "acontecendo" ? (
              <button
                className="botao"
                type="button"
                disabled={enviando}
                onClick={() => onMudarStatus("acontecendo", "O evento está acontecendo.")}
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
                  disabled={enviando}
                  onClick={() => onMudarStatus("finalizado", "O evento foi encerrado.")}
                >
                  <TextoComIcone icone="encerrar">{enviando ? "Encerrando…" : "Confirmar encerramento"}</TextoComIcone>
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
                  disabled={enviando}
                  onClick={() => onMudarStatus("cancelado", "O evento foi cancelado.")}
                >
                  <TextoComIcone icone="fechar">{enviando ? "Cancelando…" : "Confirmar cancelamento"}</TextoComIcone>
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
                disabled={enviando}
                onClick={() => onMudarStatus("planejando", "O evento voltou para planejamento.")}
              >
                <TextoComIcone icone="reabrir">{enviando ? "Reabrindo…" : "Confirmar reabertura"}</TextoComIcone>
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
            <button className="botao botao-perigo" type="button" disabled={enviando} onClick={onDeletar}>
              <TextoComIcone icone="remover">{enviando ? "Deletando…" : "Confirmar exclusão"}</TextoComIcone>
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
