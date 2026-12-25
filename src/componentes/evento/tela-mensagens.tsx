"use client";

import { useEffect, useState } from "react";
import type { EnviarAcao } from "@/componentes/evento/acoes";
import { IconeClay, TextoComIcone, TituloComIcone, type NomeIconeClay } from "@/componentes/icone-clay";
import type { EnvioWhatsappPublico, EventoAberto } from "@/lib/tipos";
import {
  TIPOS_WHATSAPP,
  rotuloTipoWhatsapp,
  textoTipoWhatsapp,
  type ContagemWhatsapp,
  type TipoWhatsapp,
  type TomWhatsapp,
} from "@/lib/whatsapp-tipos";

const ICONE_DO_TIPO: Record<TipoWhatsapp, NomeIconeClay> = {
  pagamento: "pagamento",
  tarefas: "tarefas",
  prazo: "calendario",
  quando: "calendario",
  confirmacao: "pessoas",
  gastos: "nota",
};

function textoQuantidade(quantidade: number): string {
  return quantidade === 1 ? "Vai para 1 pessoa" : `Vai para ${quantidade} pessoas`;
}

function motivoSemEnvio(tipo: TipoWhatsapp, dados: EventoAberto): string {
  if (tipo === "pagamento") {
    return dados.pagamento.custoPorPessoa == null
      ? "Defina o valor por pessoa antes."
      : "Ninguém com telefone está devendo.";
  }
  if (tipo === "tarefas") return "Não há tarefa sem preenchimento.";
  if (tipo === "prazo") return "Não há tarefa aberta com prazo.";
  if (tipo === "quando") {
    return !dados.evento.data && !dados.evento.local
      ? "Informe a data ou o local antes."
      : "Ninguém confirmado com telefone.";
  }
  if (tipo === "confirmacao") return "Ninguém adicionado espera confirmação.";
  if (dados.evento.status !== "finalizado") return "O resumo sai depois que o evento terminar.";
  if (dados.pagamento.custoPorPessoa == null) return "Defina o valor por pessoa antes.";
  return "Ninguém confirmado com telefone.";
}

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
            <h3 className="titulo-secao">
              <TituloComIcone icone="disparar">Disparar</TituloComIcone>
            </h3>
            {whatsappConfigurado === false ? (
              <p className="ajuda">As mensagens ficam paradas por enquanto.</p>
            ) : whatsappConfigurado !== true || !destinatarios ? null : (
              <>
                <p className="ajuda">Toque em Enviar e confirme. O telefone de cada pessoa continua oculto.</p>
                {TIPOS_WHATSAPP.map((tipo) => {
                  const quantidade = destinatarios[tipo] ?? 0;
                  const podeEnviar = quantidade > 0;
                  const confirmando = tipoPendente === tipo;
                  return (
                    <div
                      key={tipo}
                      className={confirmando ? "disparo-whatsapp disparo-whatsapp-aberto" : "disparo-whatsapp"}
                    >
                      <div className="disparo-whatsapp-linha">
                        <IconeClay nome={ICONE_DO_TIPO[tipo]} tamanho="sm" />
                        <div className="disparo-whatsapp-texto">
                          <strong>{textoTipoWhatsapp(tipo)}</strong>
                          <span className="ajuda">
                            {podeEnviar ? textoQuantidade(quantidade) : motivoSemEnvio(tipo, dados)}
                          </span>
                        </div>
                        {podeEnviar && !confirmando ? (
                          <button
                            className="botao-mini disparo-whatsapp-enviar"
                            type="button"
                            disabled={enviandoWhatsapp != null}
                            onClick={() => setTipoPendente(tipo)}
                          >
                            <TextoComIcone icone="whatsapp">Enviar</TextoComIcone>
                          </button>
                        ) : null}
                        {!podeEnviar ? <span className="disparo-whatsapp-selo">Sem envio</span> : null}
                      </div>
                      {confirmando ? (
                        <div className="disparo-whatsapp-confirma">
                          <p className="ajuda">
                            Esta mensagem vai para {quantidade} {quantidade === 1 ? "pessoa" : "pessoas"}.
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
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </>
            )}
          </div>
        ) : null}
        {whatsapp.ativo || historico.length > 0 ? (
          <div className="historico-whatsapp">
            <h3 className="titulo-secao">
              <TituloComIcone icone="historico">Histórico de envios</TituloComIcone>
            </h3>
            {historico.length === 0 ? (
              <div className="vazio-historico-whatsapp">
                <IconeClay nome="historico" tamanho="sm" />
                <div>
                  <p>Nenhuma mensagem enviada ainda.</p>
                  <p className="ajuda">Quando você disparar, o registro aparece aqui.</p>
                </div>
              </div>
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
