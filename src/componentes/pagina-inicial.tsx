"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { AvatarClay } from "@/componentes/avatar-clay";
import { EscolhaIdioma } from "@/componentes/escolha-idioma";
import { FormularioCriarEvento } from "@/componentes/formulario-criar-evento";
import { FormularioEntrada } from "@/componentes/formulario-entrada";
import { InstalarApp } from "@/componentes/instalar-app";
import { IconeClay, TextoComIcone } from "@/componentes/icone-clay";
import { useIdioma } from "@/componentes/provedor-idioma";
import { SeloStatusEvento } from "@/componentes/selo-status-evento";
import { formatarDinheiro } from "@/lib/churrasco";
import type { SessaoHome } from "@/lib/leitura-pagina";
import { partesData } from "@/lib/quando";
import type { EventoResumo } from "@/lib/tipos";
import { desligarPush } from "@/lib/push-cliente";
import { traduzirErro } from "@/lib/traduzir-erro";

export function PaginaInicial({ sessaoInicial }: { sessaoInicial: SessaoHome | null }) {
  const { idioma, textos } = useIdioma();
  const [carregando, setCarregando] = useState(sessaoInicial == null);
  const [autenticado, setAutenticado] = useState(sessaoInicial?.autenticado ?? false);
  const [nomeConta, setNomeConta] = useState(sessaoInicial?.nome ?? "");
  const [eventos, setEventos] = useState<EventoResumo[]>(sessaoInicial?.eventos ?? []);
  const [telefone, setTelefone] = useState("");
  const [nome, setNome] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [criando, setCriando] = useState(false);
  const [modoEntrada, setModoEntrada] = useState<"entrar" | "cadastrar">("entrar");

  function aplicarSessao(dados: SessaoHome) {
    setAutenticado(dados.autenticado);
    setNomeConta(dados.nome ?? "");
    setEventos(dados.eventos ?? []);
  }

  useEffect(() => {
    if (sessaoInicial) return;
    let ativo = true;
    fetch("/api/eu", { cache: "no-store" })
      .then(async (resposta) => {
        const dados = (await resposta.json()) as SessaoHome;
        if (ativo) aplicarSessao(dados);
      })
      .catch(() => {
        if (ativo) setErro(textos.falhaEntrada);
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, [sessaoInicial, textos.falhaEntrada]);

  async function entrar(evento: FormEvent) {
    evento.preventDefault();
    setErro("");
    setEnviando(true);
    try {
      const resposta = await fetch("/api/entrar", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(modoEntrada === "cadastrar" ? { telefone, nome } : { telefone }),
      });
      const dados = (await resposta.json()) as SessaoHome & { erro?: string };
      if (!resposta.ok || !dados.autenticado) {
        setErro(dados.erro ?? textos.falhaEntrar);
        return;
      }
      aplicarSessao(dados);
      setModoEntrada("entrar");
      setCriando(false);
    } catch {
      setErro(textos.falhaEntrar);
    } finally {
      setEnviando(false);
    }
  }

  async function sair() {
    setErro("");
    await desligarPush().catch(() => undefined);
    await fetch("/api/sair", { method: "POST" });
    setAutenticado(false);
    setNomeConta("");
    setEventos([]);
    setTelefone("");
    setNome("");
    setModoEntrada("entrar");
    setCriando(false);
  }

  return (
    <main className={!carregando && !autenticado ? "pagina pagina-entrada" : "pagina"}>
      <p className="marca">
        <IconeClay nome="festa" tamanho="sm" />
        {textos.marca}
      </p>

      {carregando ? (
        <p className="carregando" role="status">
          {textos.carregando}
        </p>
      ) : null}

      {!carregando && !autenticado ? (
        <div className="entra-tela">
          <h1>{textos.entrar}</h1>
          <p className="lead">{modoEntrada === "cadastrar" ? textos.entrarLeadCadastro : textos.entrarLead}</p>
          <FormularioEntrada
            modo={modoEntrada}
            telefone={telefone}
            nome={nome}
            erro={erro}
            enviando={enviando}
            textoEntrar={textos.entrar}
            idPrefixo="inicio"
            onTelefone={setTelefone}
            onNome={setNome}
            onModo={(modo) => {
              setErro("");
              setModoEntrada(modo);
            }}
            onSubmit={entrar}
          />
          <EscolhaIdioma />
          <p className="walkthrough-atalho">
            <Link href="/conhecer">
              <TextoComIcone icone="conhecer">{textos.comoFunciona}</TextoComIcone>
            </Link>
          </p>
          <InstalarApp />
        </div>
      ) : null}

      {!carregando && autenticado ? (
        <div className="entra-tela">
          <div className="home-topo">
            <div className="home-topo-linha">
              <h1>{textos.seusEventos}</h1>
              {nomeConta ? (
                <Link className="quem-sou quem-sou-home" href="/perfil">
                  <AvatarClay id={nomeConta} nome={nomeConta} tamanho="sm" />
                  <span>{nomeConta}</span>
                </Link>
              ) : null}
            </div>
            <p className="lead">{textos.homeLead}</p>
          </div>

          {erro && !criando ? (
            <p className="erro" role="alert">
              {traduzirErro(erro, idioma)}
            </p>
          ) : null}

          {eventos.length > 0 ? (
            <section className="bloco lista-home">
              <ul className="lista lista-eventos">
                {eventos.map((evento) => {
                  const data = partesData(evento.data, idioma);
                  return (
                    <li key={evento.id}>
                      <div className="cartao-evento-bloco">
                        <Link className="cartao-evento" href={`/e/${evento.id}`}>
                          {data ? (
                            <span className="mostrador-data">
                              <span className="mostrador-data-mes">{data.mes}</span>
                              <span className="mostrador-data-dia">{data.dia}</span>
                              <span className="mostrador-data-ano">{data.ano}</span>
                            </span>
                          ) : (
                            <IconeClay nome="calendario" tamanho="md" />
                          )}
                          <span className="cartao-evento-texto">
                            <span className="cartao-evento-topo">
                              <span className="cartao-evento-nome">{evento.nome}</span>
                              <span className="cartao-evento-selos">
                                <SeloStatusEvento status={evento.status} />
                                {evento.naoLidas > 0 ? (
                                  <span className="selo-novas">{textos.novas(evento.naoLidas)}</span>
                                ) : null}
                              </span>
                            </span>
                            {evento.hora ? <span className="cartao-evento-hora">{textos.horaAs(evento.hora)}</span> : null}
                            {evento.local ? <span className="cartao-evento-local">{evento.local}</span> : null}
                          </span>
                        </Link>
                        {evento.faltaPagar != null ? (
                          <Link className="cartao-evento-pix" href={`/e/${evento.id}#pix`}>
                            <IconeClay nome="pix" tamanho="sm" />
                            <span>{textos.faltaPagarPix(formatarDinheiro(evento.faltaPagar))}</span>
                            <strong>{textos.pagarComPix}</strong>
                          </Link>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : (
            <p className="vazio">{textos.semEventos}</p>
          )}

          {!criando ? (
            <div className="acoes acoes-home">
              <button className="botao" type="button" onClick={() => setCriando(true)}>
                <TextoComIcone icone="adicionar">{textos.criarEvento}</TextoComIcone>
              </button>
              <Link className="botao botao-secundario" href="/perfil">
                <TextoComIcone icone="eu">{textos.perfil}</TextoComIcone>
              </Link>
              <button className="botao botao-secundario" type="button" onClick={() => void sair()}>
                <TextoComIcone icone="entrar">{textos.outroTelefone}</TextoComIcone>
              </button>
            </div>
          ) : (
            <FormularioCriarEvento
              onCancelar={() => setCriando(false)}
              onCriado={(evento) => {
                window.location.href = `/e/${evento.id}`;
              }}
            />
          )}
          {!criando ? (
            <>
              <EscolhaIdioma />
              <p className="walkthrough-atalho">
                <Link href="/conhecer">
                  <TextoComIcone icone="conhecer">{textos.comoFunciona}</TextoComIcone>
                </Link>
              </p>
              <InstalarApp />
            </>
          ) : null}
        </div>
      ) : null}
    </main>
  );
}
