"use client";

import { useEffect, useRef, useState } from "react";
import type { EnviarAcao } from "@/componentes/evento/acoes";
import { IconeClay, TextoComIcone, TituloComIcone, type NomeIconeClay } from "@/componentes/icone-clay";
import { useIdioma } from "@/componentes/provedor-idioma";
import type { EnvioWhatsappPublico, EventoAberto } from "@/lib/tipos";
import { rotuloTipoEnvio, textoTipoEnvio, textoTom, type Textos } from "@/lib/textos";
import {
  TIPOS_WHATSAPP,
  TONS_WHATSAPP,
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

const ICONE_DO_TOM: Record<TomWhatsapp, NomeIconeClay> = {
  rustico: "tomRustico",
  brincadeira: "tomBrincadeira",
  cordial: "tomCordial",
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
  const [previas, setPrevias] = useState<Partial<Record<TipoWhatsapp, string>>>({});
  const [historico, setHistorico] = useState<EnvioWhatsappPublico[]>([]);
  const [historicoAberto, setHistoricoAberto] = useState(true);
  const [cartaVirada, setCartaVirada] = useState<string | null>(null);
  const [tomAberto, setTomAberto] = useState(false);
  const tomRef = useRef<HTMLDivElement>(null);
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
    const resposta = await fetch(`/api/eventos/${eventoId}/whatsapp?idioma=${idioma}`);
    const corpo = (await resposta.json()) as {
      configurado?: boolean;
      destinatarios?: ContagemWhatsapp;
      previas?: Partial<Record<TipoWhatsapp, string>>;
      historico?: EnvioWhatsappPublico[];
    };
    if (!resposta.ok) return;
    setWhatsappConfigurado(Boolean(corpo.configurado));
    setDestinatarios(corpo.destinatarios ?? null);
    setPrevias(corpo.previas ?? {});
    setHistorico(corpo.historico ?? []);
  }

  useEffect(() => {
    void carregarWhatsapp();
  }, [eventoId, idioma, dados.whatsapp?.ativo, dados.whatsapp?.tom, dados.participantes.length, dados.tarefas.length]);

  function virarCarta(id: string) {
    setTipoPendente(null);
    setTomAberto(false);
    setCartaVirada((atual) => (atual === id ? null : id));
  }

  useEffect(() => {
    if (!tomAberto) return;
    function fechar(evento: MouseEvent) {
      const alvo = evento.target as Node | null;
      if (alvo && tomRef.current?.contains(alvo)) return;
      setTomAberto(false);
    }
    function tecla(evento: KeyboardEvent) {
      if (evento.key === "Escape") setTomAberto(false);
    }
    document.addEventListener("mousedown", fechar);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("mousedown", fechar);
      document.removeEventListener("keydown", tecla);
    };
  }, [tomAberto]);

  useEffect(() => {
    if (!whatsapp?.ativo) setTomAberto(false);
  }, [whatsapp?.ativo]);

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
    <section className="cartao bloco bloco-mensagens">
      <div className="secao-cabeca">
        <h2 className="titulo-secao">
          <TituloComIcone icone="whatsapp">{textos.mensagens}</TituloComIcone>
        </h2>
      </div>
      <div className="bloco-whatsapp">
        <div className={`whatsapp-estado${whatsapp.ativo ? " whatsapp-estado-ligado" : " whatsapp-estado-desligado"}`}>
          <div className="whatsapp-estado-texto">
            <strong>{whatsapp.ativo ? textos.whatsappLigadoCurto : textos.whatsappDesligadoCurto}</strong>
            <p className="ajuda">{whatsapp.ativo ? textos.whatsappLigadoAjuda : textos.whatsappDesligadoAjuda}</p>
          </div>
          <button
            className={`botao-mini ${whatsapp.ativo ? "whatsapp-desligar" : "whatsapp-ligar"}`}
            type="button"
            disabled={salvandoWhatsapp}
            aria-label={whatsapp.ativo ? textos.desligarWhatsapp : textos.ligarWhatsapp}
            onClick={() => void salvarWhatsapp(!whatsapp.ativo, whatsapp.tom)}
          >
            <TextoComIcone icone="whatsapp">
              {whatsapp.ativo ? textos.desligarWhatsappCurto : textos.ligarWhatsappCurto}
            </TextoComIcone>
          </button>
        </div>
        {whatsapp.ativo && whatsappConfigurado === false ? (
          <p className="vazio">{textos.whatsappNaoPronto}</p>
        ) : null}
        {whatsapp.ativo ? (
          <div className={`tons-whatsapp${tomAberto ? " tons-whatsapp-aberto" : ""}`}>
            <div className="tons-whatsapp-linha">
              <h3 className="titulo-secao" id="tom-mensagens">
                {textos.tomMensagens}
              </h3>
              <div className="tom-whatsapp-dropdown" ref={tomRef}>
                <button
                  className="tom-whatsapp-gatilho"
                  type="button"
                  disabled={salvandoWhatsapp}
                  aria-haspopup="listbox"
                  aria-expanded={tomAberto}
                  aria-label={`${textos.tomMensagens}: ${textoTom(whatsapp.tom, idioma).nome}`}
                  onClick={() => setTomAberto((atual) => !atual)}
                >
                  <IconeClay nome={ICONE_DO_TOM[whatsapp.tom]} tamanho="sm" />
                  <span>{textoTom(whatsapp.tom, idioma).nome}</span>
                </button>
                {tomAberto ? (
                  <div className="tom-whatsapp-lista" role="listbox" aria-labelledby="tom-mensagens">
                    {TONS_WHATSAPP.map((tom) => {
                      const rotulo = textoTom(tom, idioma);
                      const escolhido = whatsapp.tom === tom;
                      return (
                        <button
                          key={tom}
                          className={`tom-whatsapp-opcao${escolhido ? " escolhido" : ""}`}
                          type="button"
                          role="option"
                          aria-selected={escolhido}
                          disabled={salvandoWhatsapp}
                          onClick={() => {
                            setTomAberto(false);
                            if (!escolhido) void salvarWhatsapp(whatsapp.ativo, tom);
                          }}
                        >
                          <IconeClay nome={ICONE_DO_TOM[tom]} tamanho="sm" />
                          <span className="tom-whatsapp-texto">
                            <strong>{rotulo.nome}</strong>
                            <span className="ajuda">{rotulo.ajuda}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}
        {whatsapp.ativo ? (
          <div className="disparos-whatsapp">
            <h3 className="titulo-secao">
              <TituloComIcone icone="disparar">{textos.disparar}</TituloComIcone>
            </h3>
            {whatsappConfigurado === false ? (
              <p className="ajuda ajuda-disparar">{textos.mensagensParadas}</p>
            ) : whatsappConfigurado !== true || !destinatarios ? null : (
              <>
                <p className="ajuda ajuda-disparar">{textos.dispararAjuda}</p>
                {TIPOS_WHATSAPP.map((tipo) => {
                  const quantidade = destinatarios[tipo] ?? 0;
                  const podeEnviar = quantidade > 0;
                  const confirmando = tipoPendente === tipo;
                  const virada = cartaVirada === tipo;
                  return (
                    <div
                      key={tipo}
                      className={`disparo-whatsapp carta-flip${virada ? " virada" : ""}${confirmando ? " disparo-whatsapp-aberto" : ""}`}
                    >
                      <div className="carta-flip-interno">
                        <div className="carta-flip-face carta-flip-frente" aria-hidden={virada} inert={virada}>
                          <button
                            className="carta-flip-toque disparo-whatsapp-linha"
                            type="button"
                            aria-pressed={virada}
                            aria-label={`${textos.verMensagem}: ${textoTipoEnvio(tipo, idioma)}`}
                            onClick={() => virarCarta(tipo)}
                          >
                            <IconeClay nome={ICONE_DO_TIPO[tipo]} tamanho="sm" />
                            <div className="disparo-whatsapp-texto">
                              <strong>{textoTipoEnvio(tipo, idioma)}</strong>
                              <span className="ajuda">
                                {podeEnviar ? textos.vaiPara(quantidade) : motivoSemEnvio(tipo, dados, textos)}
                              </span>
                            </div>
                            {!podeEnviar ? <span className="disparo-whatsapp-selo">{textos.semEnvio}</span> : null}
                          </button>
                          {podeEnviar && !confirmando ? (
                            <button
                              className="botao-mini disparo-whatsapp-enviar"
                              type="button"
                              disabled={enviandoWhatsapp != null}
                              aria-label={`${textos.enviar} ${textoTipoEnvio(tipo, idioma)}`}
                              onClick={() => setTipoPendente(tipo)}
                            >
                              <TextoComIcone icone="whatsapp">{textos.enviar}</TextoComIcone>
                            </button>
                          ) : null}
                          {confirmando ? (
                            <div className="disparo-whatsapp-confirma">
                              <p className="ajuda">{textos.mensagemPara(quantidade)}</p>
                              <div className="disparo-whatsapp-acoes">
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
                                  className="botao botao-cancelar"
                                  type="button"
                                  onClick={() => setTipoPendente(null)}
                                >
                                  {textos.manterSemEnviar}
                                </button>
                              </div>
                            </div>
                          ) : null}
                        </div>
                        <button
                          className="carta-flip-face carta-flip-verso carta-flip-toque"
                          type="button"
                          aria-hidden={!virada}
                          inert={!virada}
                          aria-label={`${textos.voltarCardMensagem}: ${textoTipoEnvio(tipo, idioma)}`}
                          onClick={() => virarCarta(tipo)}
                        >
                          <span className="ajuda">{textos.previaMensagem}</span>
                          <p className="carta-flip-mensagem">{previas[tipo] || textos.previaMensagem}</p>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </>
            )}
          </div>
        ) : null}
        {whatsapp.ativo || historico.length > 0 ? (
          <details
            className="historico-whatsapp"
            open={historicoAberto}
            onToggle={(evento) => {
              const aberto = evento.currentTarget.open;
              setHistoricoAberto(aberto);
              if (aberto) return;
              setCartaVirada((atual) =>
                atual && historico.some((envio) => envio.id === atual) ? null : atual,
              );
            }}
          >
            <summary className="historico-whatsapp-cabeca">
              <h3 className="historico-whatsapp-titulo">
                <TituloComIcone icone="historico">{textos.historicoEnvios}</TituloComIcone>
              </h3>
              {historico.length > 0 ? <span className="historico-whatsapp-conta">{historico.length}</span> : null}
            </summary>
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
                {historico.map((envio) => {
                  const virada = cartaVirada === envio.id;
                  return (
                    <li key={envio.id}>
                      <div className={`item-historico-whatsapp carta-flip${virada ? " virada" : ""}`}>
                        <div className="carta-flip-interno">
                          <button
                            className="carta-flip-face carta-flip-frente carta-flip-toque"
                            type="button"
                            aria-pressed={virada}
                            aria-hidden={virada}
                            inert={virada}
                            aria-label={`${textos.verMensagem}: ${rotuloTipoEnvio(envio.tipo, idioma)} · ${envio.destinatario}`}
                            onClick={() => virarCarta(envio.id)}
                          >
                            <p className="historico-whatsapp-topo">
                              <strong>{envio.destinatario}</strong>
                              <span>{rotuloTipoEnvio(envio.tipo, idioma)}</span>
                            </p>
                            <p className="ajuda">{textoHorarioWhatsapp(envio.criadoEm)}</p>
                            <p className={envio.enviada ? "ok" : "vazio"}>
                              {envio.enviada ? textos.enviada : textos.naoSaiu}
                            </p>
                          </button>
                          <button
                            className="carta-flip-face carta-flip-verso carta-flip-toque"
                            type="button"
                            aria-hidden={!virada}
                            inert={!virada}
                            aria-label={`${textos.voltarCardMensagem}: ${rotuloTipoEnvio(envio.tipo, idioma)} · ${envio.destinatario}`}
                            onClick={() => virarCarta(envio.id)}
                          >
                            <p className="carta-flip-mensagem">{envio.mensagem}</p>
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </details>
        ) : null}
      </div>
    </section>
  );
}
