"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { AvatarClay } from "@/componentes/avatar-clay";
import { FormularioCriarEvento } from "@/componentes/formulario-criar-evento";
import { FormularioEntrada } from "@/componentes/formulario-entrada";
import { IconeClay, TextoComIcone } from "@/componentes/icone-clay";
import { SeloStatusEvento } from "@/componentes/selo-status-evento";
import { partesData } from "@/lib/quando";
import type { EventoResumo } from "@/lib/tipos";
import { walkthroughVisto } from "@/lib/walkthrough";

type Sessao = {
  autenticado: boolean;
  nome: string | null;
  eventos: EventoResumo[];
};

function textoNovas(quantidade: number) {
  return `${quantidade} ${quantidade === 1 ? "nova" : "novas"}`;
}

export default function PaginaInicial() {
  const [carregando, setCarregando] = useState(true);
  const [autenticado, setAutenticado] = useState(false);
  const [nomeConta, setNomeConta] = useState("");
  const [eventos, setEventos] = useState<EventoResumo[]>([]);
  const [telefone, setTelefone] = useState("");
  const [nome, setNome] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [criando, setCriando] = useState(false);
  const [modoEntrada, setModoEntrada] = useState<"entrar" | "cadastrar">("entrar");

  function aplicarSessao(dados: Sessao) {
    setAutenticado(dados.autenticado);
    setNomeConta(dados.nome ?? "");
    setEventos(dados.eventos ?? []);
  }

  useEffect(() => {
    if (!walkthroughVisto()) {
      window.location.replace("/conhecer");
    }
  }, []);

  useEffect(() => {
    let ativo = true;
    fetch("/api/eu", { cache: "no-store" })
      .then(async (resposta) => {
        const dados = (await resposta.json()) as Sessao;
        if (ativo) aplicarSessao(dados);
      })
      .catch(() => {
        if (ativo) setErro("Não foi possível carregar a entrada. Tente de novo.");
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, []);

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
      const dados = (await resposta.json()) as Sessao & { erro?: string };
      if (!resposta.ok || !dados.autenticado) {
        setErro(dados.erro ?? "Não foi possível entrar. Tente de novo.");
        return;
      }
      aplicarSessao(dados);
      setModoEntrada("entrar");
      setCriando(false);
    } catch {
      setErro("Não foi possível entrar. Tente de novo.");
    } finally {
      setEnviando(false);
    }
  }

  async function sair() {
    setErro("");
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
    <main className="pagina">
      <p className="marca">
        <IconeClay nome="festa" tamanho="sm" />
        DaGalera Eventos
      </p>

      {carregando ? <p className="carregando">Carregando…</p> : null}

      {!carregando && !autenticado ? (
        <div className="entra-tela">
          <h1>Entrar</h1>
          <p className="lead">
            {modoEntrada === "cadastrar"
              ? "Informe o telefone e o nome que deve aparecer na lista."
              : "Entre com o telefone para ver seus eventos."}
          </p>
          <FormularioEntrada
            modo={modoEntrada}
            telefone={telefone}
            nome={nome}
            erro={erro}
            enviando={enviando}
            textoEntrar="Entrar"
            idPrefixo="inicio"
            onTelefone={setTelefone}
            onNome={setNome}
            onModo={(modo) => {
              setErro("");
              setModoEntrada(modo);
            }}
            onSubmit={entrar}
          />
          <p className="walkthrough-atalho">
            <Link href="/conhecer">
              <TextoComIcone icone="conhecer">Como funciona</TextoComIcone>
            </Link>
          </p>
        </div>
      ) : null}

      {!carregando && autenticado ? (
        <div className="entra-tela">
          <div className="home-topo">
            <div className="home-topo-linha">
              <h1>Seus eventos</h1>
              {nomeConta ? (
                <p className="quem-sou quem-sou-home">
                  <AvatarClay id={nomeConta} nome={nomeConta} tamanho="sm" />
                  <span>{nomeConta}</span>
                </p>
              ) : null}
            </div>
            <p className="lead">Abra um evento ou crie um novo.</p>
          </div>

          {erro && !criando ? (
            <p className="erro" role="alert">
              {erro}
            </p>
          ) : null}

          {eventos.length > 0 ? (
            <section className="bloco lista-home">
              <ul className="lista lista-eventos">
                {eventos.map((evento) => {
                  const data = partesData(evento.data);
                  return (
                    <li key={evento.id}>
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
                                <span className="selo-novas">{textoNovas(evento.naoLidas)}</span>
                              ) : null}
                            </span>
                          </span>
                          {evento.hora ? <span className="cartao-evento-hora">às {evento.hora}</span> : null}
                          {evento.local ? <span className="cartao-evento-local">{evento.local}</span> : null}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : (
            <p className="vazio">Você ainda não tem eventos.</p>
          )}

          {!criando ? (
            <div className="acoes acoes-home">
              <button className="botao" type="button" onClick={() => setCriando(true)}>
                <TextoComIcone icone="adicionar">Criar evento</TextoComIcone>
              </button>
              <button className="botao botao-secundario" type="button" onClick={() => void sair()}>
                <TextoComIcone icone="entrar">Entrar com outro telefone</TextoComIcone>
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
            <p className="walkthrough-atalho">
              <Link href="/conhecer">
                <TextoComIcone icone="conhecer">Como funciona</TextoComIcone>
              </Link>
            </p>
          ) : null}
        </div>
      ) : null}
    </main>
  );
}
