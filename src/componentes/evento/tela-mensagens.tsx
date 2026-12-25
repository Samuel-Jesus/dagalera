"use client";

import { useEffect, useState } from "react";
import type { EnviarAcao } from "@/componentes/evento/acoes";
import { IconeClay, TextoComIcone, TituloComIcone, type NomeIconeClay } from "@/componentes/icone-clay";
import { useIdioma } from "@/componentes/provedor-idioma";
import type { EnvioWhatsappPublico, EventoAberto } from "@/lib/tipos";
import { rotuloTipoEnvio, textoTipoEnvio, textoTom, type Textos } from "@/lib/textos";
import {
  TIPOS_WHATSAPP,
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

function motivoSemEnvio(tipo: TipoWhatsapp, dados: EventoAberto, textos: Textos): string {
  if (tipo === "pagamento") {
    return dados.pagamento.custoPorPessoa == null ? textos.definaValorAntes : textos.ninguemDevendo;
  }
  if (tipo === "tarefas") return textos.semTarefaAberta;
  if (tipo === "prazo") return textos.semPrazoAberto;
  if (tipo === "quando") {
    return !dados.evento.data && !dados.evento.local ? textos.informeDataLocal : textos.ninguemComTelefone;
  }
  if (tipo === "confirmacao") return textos.ninguemEsperaConfirmacao;
  if (dados.evento.status !== "finalizado") return textos.resumoDepois;
  if (dados.pagamento.custoPorPessoa == null) return textos.definaValorAntes;
  return textos.ninguemComTelefone;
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
  const { idioma, textos } = useIdioma();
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
    return data.toLocaleString(idioma === "en" ? "en-US" : "pt-BR", {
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
              ? textos.whatsappLigado
              : textos.whatsappDesligado
            : textos.tomAtualizado,
        );
      }
    } finally {
      setSalvandoWhatsapp(false);
    }
  }

  async function dispararWhatsapp(tipo: TipoWhatsapp) {
    setEnviandoWhatsapp(tipo);
    try {
      const resultado = (await enviar(`/api/eventos/${eventoId}/whatsapp`, "POST", { tipo, idioma })) as
        | (EventoAberto & { whatsappEnvio?: { enviadas: number; falhas: number } })
        | null;
      if (!resultado) return;
      const enviadas = resultado.whatsappEnvio?.enviadas ?? 0;
      const falhas = resultado.whatsappEnvio?.falhas ?? 0;
      setTipoPendente(null);
      setAviso(falhas > 0 ? textos.envioComFalha(enviadas, falhas) : textos.envioOk(enviadas));
      await carregarWhatsapp();
    } finally {
      setEnviandoWhatsapp(null);
    }
  }

  if (!whatsapp) return null;

  return (
    <section className="cartao bloco">
      <h2 className="titulo-secao">
        <TituloComIcone icone="whatsapp">{textos.mensagens}</TituloComIcone>
      </h2>
      <div className="bloco-whatsapp">
        <p className="ajuda">{whatsapp.ativo ? textos.whatsappLigadoAjuda : textos.whatsappDesligadoAjuda}</p>
        {whatsapp.ativo && whatsappConfigurado === false ? (
          <p className="vazio">{textos.whatsappNaoPronto}</p>
        ) : null}
        <div className="acoes-whatsapp">
          <button
            className={whatsapp.ativo ? "botao botao-secundario" : "botao"}
            type="button"
            disabled={salvandoWhatsapp}
            onClick={() => void salvarWhatsapp(!whatsapp.ativo, whatsapp.tom)}
          >
            <TextoComIcone icone="whatsapp">
              {whatsapp.ativo ? textos.desligarWhatsapp : textos.ligarWhatsapp}
            </TextoComIcone>
          </button>
        </div>
        {whatsapp.ativo ? (
          <fieldset className="tons-whatsapp" disabled={salvandoWhatsapp}>
            <legend>{textos.tomMensagens}</legend>
            {(
              [
                ["rustico", "tomRustico"],
                ["brincadeira", "tomBrincadeira"],
                ["cordial", "tomCordial"],
              ] as const
            ).map(([tom, icone]) => {
              const rotulo = textoTom(tom, idioma);
              return (
                <label key={tom} className="tom-whatsapp">
                  <input
                    type="radio"
                    name="tom-whatsapp"
                    checked={whatsapp.tom === tom}
                    onChange={() => void salvarWhatsapp(whatsapp.ativo, tom)}
                  />
                  <IconeClay nome={icone} tamanho="sm" />
                  <span className="tom-whatsapp-texto">
                    <strong>{rotulo.nome}</strong>
                    <span className="ajuda">{rotulo.ajuda}</span>
                  </span>
                </label>
              );
            })}
          </fieldset>
        ) : null}
        {whatsapp.ativo ? (
          <div className="disparos-whatsapp">
            <h3 className="titulo-secao">
              <TituloComIcone icone="disparar">{textos.disparar}</TituloComIcone>
            </h3>
            {whatsappConfigurado === false ? (
              <p className="ajuda">{textos.mensagensParadas}</p>
            ) : whatsappConfigurado !== true || !destinatarios ? null : (
              <>
                <p className="ajuda">{textos.dispararAjuda}</p>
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
                          <strong>{textoTipoEnvio(tipo, idioma)}</strong>
                          <span className="ajuda">
                            {podeEnviar ? textos.vaiPara(quantidade) : motivoSemEnvio(tipo, dados, textos)}
                          </span>
                        </div>
                        {podeEnviar && !confirmando ? (
                          <button
                            className="botao-mini disparo-whatsapp-enviar"
                            type="button"
                            disabled={enviandoWhatsapp != null}
                            onClick={() => setTipoPendente(tipo)}
                          >
                            <TextoComIcone icone="whatsapp">{textos.enviar}</TextoComIcone>
                          </button>
                        ) : null}
                        {!podeEnviar ? <span className="disparo-whatsapp-selo">{textos.semEnvio}</span> : null}
                      </div>
                      {confirmando ? (
                        <div className="disparo-whatsapp-confirma">
                          <p className="ajuda">{textos.mensagemPara(quantidade)}</p>
                          <button
                            className="botao"
                            type="button"
                            disabled={enviandoWhatsapp != null}
                            onClick={() => void dispararWhatsapp(tipo)}
                          >
                            <TextoComIcone icone="whatsapp">
                              {enviandoWhatsapp === tipo ? textos.enviando : textos.confirmarEnvio}
                            </TextoComIcone>
                          </button>
                          <button
                            className="botao botao-secundario"
                            type="button"
                            onClick={() => setTipoPendente(null)}
                          >
                            {textos.manterSemEnviar}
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
              <TituloComIcone icone="historico">{textos.historicoEnvios}</TituloComIcone>
            </h3>
            {historico.length === 0 ? (
              <div className="vazio-historico-whatsapp">
                <IconeClay nome="historico" tamanho="sm" />
                <div>
                  <p>{textos.nenhumaMensagem}</p>
                  <p className="ajuda">{textos.historicoAjuda}</p>
                </div>
              </div>
            ) : (
              <ul className="lista-historico-whatsapp">
                {historico.map((envio) => (
                  <li key={envio.id} className="item-historico-whatsapp">
                    <p className="historico-whatsapp-topo">
                      <strong>{envio.destinatario}</strong>
                      <span>{rotuloTipoEnvio(envio.tipo, idioma)}</span>
                    </p>
                    <p className="ajuda">{textoHorarioWhatsapp(envio.criadoEm)}</p>
                    <p>{envio.mensagem}</p>
                    <p className={envio.enviada ? "ok" : "vazio"}>{envio.enviada ? textos.enviada : textos.naoSaiu}</p>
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
