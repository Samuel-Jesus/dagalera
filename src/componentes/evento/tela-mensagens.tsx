"use client";

import { useEffect, useState } from "react";
import type { EnviarAcao } from "@/componentes/evento/acoes";
import { IconeClay, TextoComIcone, TituloComIcone } from "@/componentes/icone-clay";
import type { EnvioWhatsappPublico, EventoAberto } from "@/lib/tipos";
import {
  TIPOS_WHATSAPP,
  rotuloTipoWhatsapp,
  textoTipoWhatsapp,
  type ContagemWhatsapp,
  type TipoWhatsapp,
  type TomWhatsapp,
} from "@/lib/whatsapp-tipos";

export function TelaMensagens({
  dados,
  eventoId,
  enviar,
  setAviso,
}: {
  dados: EventoAberto;
  eventoId: string;
  enviar: EnviarAcao;
  setAviso: (valor: string) => void;
}) {
  const [salvandoWhatsapp, setSalvandoWhatsapp] = useState(false);
  const [enviandoWhatsapp, setEnviandoWhatsapp] = useState<TipoWhatsapp | null>(null);
  const [tipoPendente, setTipoPendente] = useState<TipoWhatsapp | null>(null);
  const [whatsappConfigurado, setWhatsappConfigurado] = useState<boolean | null>(null);
  const [destinatarios, setDestinatarios] = useState<ContagemWhatsapp | null>(null);
  const [historico, setHistorico] = useState<EnvioWhatsappPublico[]>([]);
  const whatsapp = dados.whatsapp;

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

  if (!whatsapp) return null;

  return (
    <section className="cartao bloco">
      <h2 className="titulo-secao">
        <TituloComIcone icone="whatsapp">Mensagens</TituloComIcone>
      </h2>
      <div className="bloco-whatsapp">
        <p className="ajuda">
          {whatsapp.ativo
            ? "Escolha o tom e mande cada mensagem quando quiser."
            : "Ligue o WhatsApp para cobrar e lembrar o grupo."}
        </p>
        {whatsapp.ativo && whatsappConfigurado === false ? (
          <p className="vazio">O WhatsApp ainda não está pronto neste app. As mensagens não saem.</p>
        ) : null}
        <div className="acoes-whatsapp">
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
        {whatsapp.ativo ? (
          <fieldset className="tons-whatsapp" disabled={salvandoWhatsapp}>
            <legend>Tom das mensagens</legend>
            {(
              [
                ["rustico", "Rústico", "Direto e sem cerimônia.", "tomRustico"],
                ["brincadeira", "Brincadeira", "Humor leve.", "tomBrincadeira"],
                ["cordial", "Cordial", "Educado, bom para cobrança.", "tomCordial"],
              ] as const
            ).map(([tom, nome, ajuda, icone]) => (
              <label key={tom} className="tom-whatsapp">
                <input
                  type="radio"
                  name="tom-whatsapp"
                  checked={whatsapp.tom === tom}
                  onChange={() => void salvarWhatsapp(whatsapp.ativo, tom)}
                />
                <IconeClay nome={icone} tamanho="sm" />
                <span className="tom-whatsapp-texto">
                  <strong>{nome}</strong>
                  <span className="ajuda">{ajuda}</span>
                </span>
              </label>
            ))}
          </fieldset>
        ) : null}
        {whatsapp.ativo ? (
          <div className="disparos-whatsapp">
            <h3 className="titulo-secao">Disparar</h3>
            {whatsappConfigurado === false ? (
              <p className="ajuda">As mensagens ficam paradas por enquanto.</p>
            ) : whatsappConfigurado !== true || !destinatarios ? null : (
              TIPOS_WHATSAPP.map((tipo) => {
                const quantidade = destinatarios[tipo] ?? 0;
                const podeEnviar = quantidade > 0;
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
                        <button className="botao botao-secundario" type="button" onClick={() => setTipoPendente(null)}>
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
              })
            )}
          </div>
        ) : null}
        {whatsapp.ativo || historico.length > 0 ? (
          <div className="historico-whatsapp">
            <h3 className="titulo-secao">Histórico de envios</h3>
            {historico.length === 0 ? (
              <p className="vazio">Ainda não há mensagem de WhatsApp registrada neste evento.</p>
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
        ) : null}
      </div>
    </section>
  );
}
