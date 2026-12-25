"use client";

import { useEffect, useState } from "react";
import type { EnviarAcao } from "@/componentes/evento/acoes";
import { type AcaoGestao } from "@/componentes/evento/telas";
import { CamposQuando, type CamposQuandoValor } from "@/componentes/campos-quando";
import { SeloStatusEvento } from "@/componentes/selo-status-evento";
import { TextoComIcone, TituloComIcone } from "@/componentes/icone-clay";
import { textoEventoFechado, type StatusEvento } from "@/lib/status-evento";
import type { EnvioWhatsappPublico, EventoAberto } from "@/lib/tipos";
import {
  TIPOS_WHATSAPP,
  rotuloTipoWhatsapp,
  textoTipoWhatsapp,
  type ContagemWhatsapp,
  type TipoWhatsapp,
  type TomWhatsapp,
} from "@/lib/whatsapp-tipos";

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
  function textoHorarioWhatsapp(valor: string): string {
    const data = new Date(valor);
    if (Number.isNaN(data.getTime())) return valor;
    return data.toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  const [salvandoNome, setSalvandoNome] = useState(false);
  const [salvandoQuando, setSalvandoQuando] = useState(false);
  const [mudandoStatus, setMudandoStatus] = useState(false);
  const [deletando, setDeletando] = useState(false);
  const [salvandoWhatsapp, setSalvandoWhatsapp] = useState(false);
  const [enviandoWhatsapp, setEnviandoWhatsapp] = useState<TipoWhatsapp | null>(null);
  const [tipoPendente, setTipoPendente] = useState<TipoWhatsapp | null>(null);
  const [whatsappConfigurado, setWhatsappConfigurado] = useState(false);
  const [destinatarios, setDestinatarios] = useState<ContagemWhatsapp | null>(null);
  const [historico, setHistorico] = useState<EnvioWhatsappPublico[]>([]);
  const whatsapp = dados.whatsapp;

  async function mudarStatus(status: StatusEvento, mensagem: string) {
    setMudandoStatus(true);
    try {
      await onMudarStatus(status, mensagem);
    } finally {
      setMudandoStatus(false);
    }
  }

  async function carregarWhatsapp() {
    const resposta = await fetch(`/api/eventos/${eventoId}/whatsapp`);
    const corpo = (await resposta.json()) as {
      configurado?: boolean;
      destinatarios?: ContagemWhatsapp;
      historico?: EnvioWhatsappPublico[];
    };
    if (!resposta.ok) return;
    setWhatsappConfigurado(Boolean(corpo.configurado));
    setDestinatarios(corpo.destinatarios ?? null);
    setHistorico(corpo.historico ?? []);
  }

  useEffect(() => {
    void carregarWhatsapp();
  }, [eventoId, dados.whatsapp?.ativo, dados.whatsapp?.tom, dados.participantes.length, dados.tarefas.length]);

  async function salvarWhatsapp(ativo: boolean, tom: TomWhatsapp) {
    setSalvandoWhatsapp(true);
    try {
      const ok = Boolean(await enviar(`/api/eventos/${eventoId}/whatsapp`, "PATCH", { ativo, tom }));
      if (ok) {
        setAviso(
          ativo !== whatsapp?.ativo
            ? ativo
              ? "WhatsApp do evento ligado."
              : "WhatsApp do evento desligado."
            : "Tom das mensagens atualizado.",
        );
      }
    } finally {
      setSalvandoWhatsapp(false);
    }
  }

  async function dispararWhatsapp(tipo: TipoWhatsapp) {
    setEnviandoWhatsapp(tipo);
    try {
      const resultado = (await enviar(`/api/eventos/${eventoId}/whatsapp`, "POST", { tipo })) as
        | (EventoAberto & { whatsappEnvio?: { enviadas: number; falhas: number } })
        | null;
      if (!resultado) return;
      const enviadas = resultado.whatsappEnvio?.enviadas ?? 0;
      const falhas = resultado.whatsappEnvio?.falhas ?? 0;
      setTipoPendente(null);
      setAviso(
        falhas > 0
          ? `Mensagem enviada para ${enviadas} ${enviadas === 1 ? "pessoa" : "pessoas"}. ${falhas} não saiu.`
          : `Mensagem enviada para ${enviadas} ${enviadas === 1 ? "pessoa" : "pessoas"}.`,
      );
      await carregarWhatsapp();
    } finally {
      setEnviandoWhatsapp(null);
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
      {whatsapp ? (
        <div className="bloco-whatsapp">
          <h3 className="titulo-secao">
            <TituloComIcone icone="whatsapp">WhatsApp</TituloComIcone>
          </h3>
          <p className="ajuda">
            Quem organiza liga o envio, escolhe o tom do evento e dispara cada mensagem. Nada sai sozinho.
          </p>
          {!whatsappConfigurado ? (
            <p className="ajuda">A Evolution API ainda não está configurada neste app.</p>
          ) : null}
          <div className="acoes-status">
            <button
              className={whatsapp.ativo ? "botao botao-secundario" : "botao"}
              type="button"
              disabled={salvandoWhatsapp}
              onClick={() => void salvarWhatsapp(!whatsapp.ativo, whatsapp.tom)}
            >
              <TextoComIcone icone="whatsapp">
                {whatsapp.ativo ? "Desligar WhatsApp" : "Ligar WhatsApp"}
              </TextoComIcone>
            </button>
          </div>
          <fieldset className="tons-whatsapp" disabled={!whatsapp.ativo || salvandoWhatsapp}>
            <legend>Tom das mensagens</legend>
            {(
              [
                ["rustico", "Rústico", "Direto e sem cerimônia."],
                ["brincadeira", "Brincadeira", "Humor leve."],
                ["cordial", "Cordial", "Educado, bom para cobrança."],
              ] as const
            ).map(([tom, nome, ajuda]) => (
              <label key={tom} className="tom-whatsapp">
                <input
                  type="radio"
                  name="tom-whatsapp"
                  checked={whatsapp.tom === tom}
                  onChange={() => void salvarWhatsapp(whatsapp.ativo, tom)}
                />
                <span>
                  <strong>{nome}</strong>
                  <span className="ajuda">{ajuda}</span>
                </span>
              </label>
            ))}
          </fieldset>
          <div className="acoes-status">
            {TIPOS_WHATSAPP.map((tipo) => {
              const quantidade = destinatarios?.[tipo] ?? 0;
              const podeEnviar = whatsapp.ativo && whatsappConfigurado && quantidade > 0;
              return (
                <div key={tipo} className="disparo-whatsapp">
                  {tipoPendente === tipo ? (
                    <>
                      <p className="ajuda">
                        Esta mensagem vai para {quantidade} {quantidade === 1 ? "pessoa" : "pessoas"}. O telefone
                        continua oculto.
                      </p>
                      <button
                        className="botao"
                        type="button"
                        disabled={enviandoWhatsapp != null}
                        onClick={() => void dispararWhatsapp(tipo)}
                      >
                        <TextoComIcone icone="whatsapp">
                          {enviandoWhatsapp === tipo ? "Enviando…" : "Confirmar envio"}
                        </TextoComIcone>
                      </button>
                      <button
                        className="botao botao-secundario"
                        type="button"
                        onClick={() => setTipoPendente(null)}
                      >
                        Manter sem enviar
                      </button>
                    </>
                  ) : (
                    <button
                      className="botao botao-secundario"
                      type="button"
                      disabled={!podeEnviar || enviandoWhatsapp != null}
                      onClick={() => setTipoPendente(tipo)}
                    >
                      <TextoComIcone icone="whatsapp">
                        {textoTipoWhatsapp(tipo)}
                        {quantidade > 0 ? ` · ${quantidade}` : ""}
                      </TextoComIcone>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          <div className="historico-whatsapp">
            <h3 className="titulo-secao">Histórico de envios</h3>
            {historico.length === 0 ? (
              <p className="ajuda">Ainda não há mensagem de WhatsApp registrada neste evento.</p>
            ) : (
              <ul className="lista-historico-whatsapp">
                {historico.map((envio) => (
                  <li key={envio.id} className="item-historico-whatsapp">
                    <p className="historico-whatsapp-topo">
                      <strong>{envio.destinatario}</strong>
                      <span>{rotuloTipoWhatsapp(envio.tipo)}</span>
                    </p>
                    <p className="ajuda">{textoHorarioWhatsapp(envio.criadoEm)}</p>
                    <p>{envio.mensagem}</p>
                    <p className={envio.enviada ? "ok" : "vazio"}>{envio.enviada ? "Enviada" : "Não saiu"}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : null}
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
