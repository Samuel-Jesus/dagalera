"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useParams } from "next/navigation";
import type {
  DestinoNotificacao,
  EventoAberto,
  EventoFechado,
  EventoResumo,
  ItemPublico,
  PessoaPublica,
  TarefaPublica,
} from "@/lib/tipos";
import { AvatarClay } from "@/componentes/avatar-clay";
import { BlocoBrincadeiras } from "@/componentes/bloco-brincadeiras";
import { BlocoChurrasco } from "@/componentes/bloco-churrasco";
import { BlocoNotasCompra } from "@/componentes/bloco-notas-compra";
import { CampoTelefone } from "@/componentes/campo-telefone";
import { EditorRico } from "@/componentes/editor-rico";
import { FormularioEntrada } from "@/componentes/formulario-entrada";
import { IconeClay, TituloComIcone, type NomeIconeClay } from "@/componentes/icone-clay";
import { SeloStatusEvento } from "@/componentes/selo-status-evento";
import { TextoMarkdown } from "@/componentes/texto-markdown";
import {
  CAMPOS_PRESENCA_VAZIOS,
  CamposPresenca,
  corpoDaPresenca,
  type CamposPresencaValor,
} from "@/componentes/campos-presenca";
import {
  CAMPOS_QUANDO_VAZIOS,
  CamposQuando,
  type CamposQuandoValor,
} from "@/componentes/campos-quando";
import { formatarDinheiro, type PrecosChurrasco } from "@/lib/churrasco";
import { dinheiroDaMascara, mascaraDinheiro } from "@/lib/dinheiro";
import { textoDaPresenca } from "@/lib/presenca";
import { textoQuandoLocal } from "@/lib/quando";
import { montarResumoGrupo } from "@/lib/resumo-evento";
import { eventoAceitaMudanca, textoEventoFechado, type StatusEvento } from "@/lib/status-evento";

type Estado =
  | { fase: "carregando" }
  | { fase: "ausente" }
  | { fase: "entrada"; evento: EventoResumo; nome: string | null }
  | { fase: "evento"; dados: EventoAberto };

type TelaEvento =
  | "inicio"
  | "pessoas"
  | "churrasco"
  | "compras"
  | "tarefas"
  | "brincadeiras"
  | "mais"
  | "compartilhar"
  | "ajustes"
  | "eu";

const TELAS_EVENTO: TelaEvento[] = [
  "inicio",
  "pessoas",
  "churrasco",
  "compras",
  "tarefas",
  "brincadeiras",
  "mais",
  "compartilhar",
  "ajustes",
  "eu",
];

const ABAS_APP: { id: TelaEvento; rotulo: string; icone: NomeIconeClay }[] = [
  { id: "inicio", rotulo: "Início", icone: "inicio" },
  { id: "pessoas", rotulo: "Pessoas", icone: "pessoas" },
  { id: "compras", rotulo: "Compras", icone: "compras" },
  { id: "tarefas", rotulo: "Tarefas", icone: "tarefas" },
  { id: "mais", rotulo: "Mais", icone: "mais" },
];

function telaDoHash(hash: string): TelaEvento {
  const valor = hash.replace(/^#/, "") as TelaEvento;
  return TELAS_EVENTO.includes(valor) ? valor : "inicio";
}

function abaDaTela(tela: TelaEvento): TelaEvento {
  if (tela === "churrasco" || tela === "brincadeiras" || tela === "compartilhar" || tela === "ajustes" || tela === "eu") {
    return "mais";
  }
  return tela;
}

function telaComVoltar(tela: TelaEvento): boolean {
  return abaDaTela(tela) === "mais" && tela !== "mais";
}

function pesoTarefa(tarefa: TarefaPublica): number {
  if (!tarefa.feita && tarefa.responsaveis.length === 0) return 0;
  if (tarefa.feita) return 2;
  return 1;
}

function pesoItem(item: ItemPublico): number {
  if (!item.compraFeita && item.compradores.length === 0) return 0;
  if (item.compraFeita) return 2;
  return 1;
}

function textoContagem(total: number, singular: string, plural: string): string {
  return `${total} ${total === 1 ? singular : plural}`;
}

function textoQuandoNotificacao(iso: string): string {
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return "";
  const minutos = Math.max(0, Math.round((Date.now() - data.getTime()) / 60000));
  if (minutos < 1) return "agora";
  if (minutos < 60) return `há ${minutos} min`;
  const horas = Math.round(minutos / 60);
  if (horas < 24) return `há ${horas} h`;
  if (horas < 48) return "ontem";
  return data.toLocaleDateString("pt-BR");
}

async function copiarTexto(texto: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = texto;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

async function pedirEvento(id: string): Promise<EventoAberto | EventoFechado | null> {
  const resposta = await fetch(`/api/eventos/${id}`, { cache: "no-store" });
  if (resposta.status === 404) return null;
  return (await resposta.json()) as EventoAberto | EventoFechado;
}

export default function PaginaEvento() {
  const params = useParams<{ id: string }>();
  const eventoId = params.id;
  const [estado, setEstado] = useState<Estado>({ fase: "carregando" });
  const [telefone, setTelefone] = useState("");
  const [nome, setNome] = useState("");
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [editandoNome, setEditandoNome] = useState(false);
  const [nomeCorrigido, setNomeCorrigido] = useState("");
  const [nomeItem, setNomeItem] = useState("");
  const [quantidadeItem, setQuantidadeItem] = useState("");
  const [observacaoItem, setObservacaoItem] = useState("");
  const [tituloTarefa, setTituloTarefa] = useState("");
  const [escolha, setEscolha] = useState<string | null>(null);
  const [menuAberto, setMenuAberto] = useState<string | null>(null);
  const [linkEvento, setLinkEvento] = useState("");
  const [presencaEu, setPresencaEu] = useState<CamposPresencaValor>(CAMPOS_PRESENCA_VAZIOS);
  const [quandoEvento, setQuandoEvento] = useState<CamposQuandoValor>(CAMPOS_QUANDO_VAZIOS);
  const [nomeEvento, setNomeEvento] = useState("");
  const [avisoTexto, setAvisoTexto] = useState("");
  const [avisoAberto, setAvisoAberto] = useState(false);
  const [notificacoesAberto, setNotificacoesAberto] = useState(false);
  const [notificacoesNovas, setNotificacoesNovas] = useState<string[]>([]);
  const [editandoAviso, setEditandoAviso] = useState(false);
  const [saindoLista, setSaindoLista] = useState(false);
  const [tirandoId, setTirandoId] = useState<string | null>(null);
  const [opcoesPessoaId, setOpcoesPessoaId] = useState<string | null>(null);
  const [custoTexto, setCustoTexto] = useState("");
  const [chavePixTexto, setChavePixTexto] = useState("");
  const [telefonePessoa, setTelefonePessoa] = useState("");
  const [nomePessoa, setNomePessoa] = useState("");
  const [isentoPessoa, setIsentoPessoa] = useState(false);
  const [organizaPessoa, setOrganizaPessoa] = useState(false);
  const [adicionandoPessoa, setAdicionandoPessoa] = useState(false);
  const [acaoGestao, setAcaoGestao] = useState<"encerrar" | "cancelar" | "deletar" | "reabrir" | null>(null);
  const [tela, setTela] = useState<TelaEvento>("inicio");
  const [modoEntrada, setModoEntrada] = useState<"entrar" | "cadastrar">("entrar");
  const noEvento = useRef(false);

  const aplicar = useCallback((dados: EventoAberto | EventoFechado | null, modo: "completo" | "silencioso" = "completo") => {
    if (!dados) {
      noEvento.current = false;
      setEstado({ fase: "ausente" });
      return;
    }
    if (!dados.autenticado) {
      noEvento.current = false;
      setEstado({ fase: "entrada", evento: dados.evento, nome: dados.nome ?? null });
      return;
    }
    setEstado({ fase: "evento", dados });
    if (modo === "silencioso" && noEvento.current) return;
    noEvento.current = true;
    setNomeCorrigido(dados.eu.nome);
    setQuandoEvento({
      data: dados.evento.data ?? "",
      hora: dados.evento.hora ?? "",
      local: dados.evento.local ?? "",
    });
    setNomeEvento(dados.evento.nome);
    setAvisoTexto(dados.aviso);
    setCustoTexto(dados.pagamento.custoPorPessoa == null ? "" : mascaraDinheiro(dados.pagamento.custoPorPessoa));
    setChavePixTexto(dados.pagamento.chavePix ?? "");
    setSaindoLista(false);
    setTirandoId(null);
    setPresencaEu({
      crianca: dados.eu.perfil === "crianca",
      naoComeCarne: !dados.eu.comeCarne,
      acompanhantesAdultos: String(dados.eu.acompanhantesAdultos),
      acompanhantesCriancas: String(dados.eu.acompanhantesCriancas),
      acompanhantesSemCarne: String(dados.eu.acompanhantesSemCarne),
    });
  }, []);

  const carregar = useCallback(async () => {
    try {
      aplicar(await pedirEvento(eventoId), noEvento.current ? "silencioso" : "completo");
    } catch {
      setErro("Não foi possível carregar o evento. Tente de novo.");
      setEstado({
        fase: "entrada",
        evento: {
          id: eventoId,
          nome: "Evento",
          data: null,
          hora: null,
          local: null,
          status: "planejando",
          naoLidas: 0,
        },
        nome: null,
      });
    }
  }, [aplicar, eventoId]);

  useEffect(() => {
    void carregar();
    const aoVoltar = () => {
      if (document.visibilityState === "visible") void carregar();
    };
    document.addEventListener("visibilitychange", aoVoltar);
    setLinkEvento(window.location.href.split("#")[0]);
    return () => document.removeEventListener("visibilitychange", aoVoltar);
  }, [carregar]);

  async function enviarFormulario(url: string, corpo: FormData) {
    setErro("");
    setEnviando(true);
    try {
      const resposta = await fetch(url, {
        method: "POST",
        body: corpo,
      });
      const dados = (await resposta.json()) as EventoAberto & { erro?: string };
      if (!resposta.ok || !dados.autenticado) {
        setErro(dados.erro ?? "Não foi possível concluir. Tente de novo.");
        return null;
      }
      aplicar(dados);
      return dados;
    } catch {
      setErro("Não foi possível concluir. Tente de novo.");
      return null;
    } finally {
      setEnviando(false);
    }
  }

  async function enviar(url: string, metodo: string, corpo?: unknown) {
    setErro("");
    setEnviando(true);
    try {
      const resposta = await fetch(url, {
        method: metodo,
        headers: corpo ? { "content-type": "application/json" } : undefined,
        body: corpo ? JSON.stringify(corpo) : undefined,
      });
      const dados = (await resposta.json()) as EventoAberto & { erro?: string; primeiraVez?: boolean };
      if (!resposta.ok || !dados.autenticado) {
        setErro(dados.erro ?? "Não foi possível concluir. Tente de novo.");
        return null;
      }
      aplicar(dados);
      return dados;
    } catch {
      setErro("Não foi possível concluir. Tente de novo.");
      return null;
    } finally {
      setEnviando(false);
    }
  }

  async function entrar(evento: FormEvent) {
    evento.preventDefault();
    setAviso("");
    const dadosEntrada = await enviar(
      `/api/eventos/${eventoId}/entrar`,
      "POST",
      estado.fase === "entrada" && estado.nome
        ? {}
        : modoEntrada === "cadastrar"
          ? { telefone, nome }
          : { telefone },
    );
    if (dadosEntrada) {
      setModoEntrada("entrar");
      if (dadosEntrada.eu.nomeConfirmado) {
        setAviso(dadosEntrada.primeiraVez === false ? "Você já está na lista." : "Presença confirmada.");
      }
    }
  }

  async function salvarNome(evento: FormEvent) {
    evento.preventDefault();
    const ok = Boolean(await enviar(`/api/eventos/${eventoId}/nome`, "PATCH", { nome: nomeCorrigido }));
    if (ok) {
      setEditandoNome(false);
      setAviso(dados?.eu.nomeConfirmado === false ? "Nick confirmado." : "Nome atualizado.");
    }
  }

  async function sair() {
    await fetch("/api/sair", { method: "POST" });
    setTelefone("");
    setNome("");
    setModoEntrada("entrar");
    setAviso("");
    setErro("");
    await carregar();
  }

  async function mudarStatus(status: StatusEvento, mensagem: string) {
    const ok = Boolean(await enviar(`/api/eventos/${eventoId}/status`, "PATCH", { status }));
    if (ok) {
      setAcaoGestao(null);
      setAviso(mensagem);
    }
  }

  async function deletarEvento() {
    setErro("");
    setEnviando(true);
    try {
      const resposta = await fetch(`/api/eventos/${eventoId}`, { method: "DELETE" });
      const dadosExclusao = (await resposta.json()) as { ok?: boolean; erro?: string };
      if (!resposta.ok || !dadosExclusao.ok) {
        setErro(dadosExclusao.erro ?? "Não foi possível deletar o evento. Tente de novo.");
        return;
      }
      window.location.href = "/";
    } catch {
      setErro("Não foi possível deletar o evento. Tente de novo.");
    } finally {
      setEnviando(false);
    }
  }

  async function sairDaLista() {
    setErro("");
    setEnviando(true);
    try {
      const resposta = await fetch(`/api/eventos/${eventoId}/presenca`, { method: "DELETE" });
      const dadosSaida = (await resposta.json()) as EventoFechado & { erro?: string };
      if (!resposta.ok || dadosSaida.autenticado !== false) {
        setErro(dadosSaida.erro ?? "Não foi possível sair da lista. Tente de novo.");
        return;
      }
      setSaindoLista(false);
      setAviso("");
      aplicar(dadosSaida);
    } catch {
      setErro("Não foi possível sair da lista. Tente de novo.");
    } finally {
      setEnviando(false);
    }
  }

  const dados = estado.fase === "evento" ? estado.dados : null;
  const eventoAberto = Boolean(dados && eventoAceitaMudanca(dados.evento.status));
  const podeOrganizar = Boolean(dados?.organizador && eventoAberto);
  const textoResumo = useMemo(() => {
    if (!dados) return "";
    return montarResumoGrupo({
      nome: dados.evento.nome,
      status: dados.evento.status,
      quando: dados.evento,
      pessoas: dados.churrasco.pessoasLista,
      participantes: dados.participantes,
      itens: dados.itens,
      brincadeiras: dados.brincadeiras,
      churrasco: dados.churrasco,
      link: linkEvento.split("#")[0],
    });
  }, [dados, linkEvento]);
  const faltando = useMemo(() => {
    if (!dados) {
      return { compras: [] as ItemPublico[], tarefas: [] as TarefaPublica[] };
    }
    return {
      compras: dados.itens.filter((item) => item.compradores.length === 0),
      tarefas: dados.tarefas.filter((tarefa) => !tarefa.feita && tarefa.responsaveis.length === 0),
    };
  }, [dados]);
  useEffect(() => {
    const nome =
      estado.fase === "evento"
        ? estado.dados.evento.nome
        : estado.fase === "entrada"
          ? estado.evento.nome
          : "Organiza Eventos";
    document.title = nome;
    const id = window.setTimeout(() => {
      document.title = nome;
    }, 0);
    return () => window.clearTimeout(id);
  }, [estado]);

  useEffect(() => {
    const sincronizar = () => {
      setTela(telaDoHash(window.location.hash));
      setEscolha(null);
      setMenuAberto(null);
      window.scrollTo(0, 0);
    };
    sincronizar();
    window.addEventListener("hashchange", sincronizar);
    window.addEventListener("popstate", sincronizar);
    return () => {
      window.removeEventListener("hashchange", sincronizar);
      window.removeEventListener("popstate", sincronizar);
    };
  }, []);

  useEffect(() => {
    if (!aviso) return;
    const id = window.setTimeout(() => setAviso(""), 4000);
    return () => window.clearTimeout(id);
  }, [aviso]);

  useEffect(() => {
    if (!opcoesPessoaId) return;
    function fechar(evento: MouseEvent) {
      const alvo = evento.target as HTMLElement | null;
      if (alvo?.closest(".pessoa-menu")) return;
      setOpcoesPessoaId(null);
    }
    function tecla(evento: KeyboardEvent) {
      if (evento.key === "Escape") setOpcoesPessoaId(null);
    }
    document.addEventListener("mousedown", fechar);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("mousedown", fechar);
      document.removeEventListener("keydown", tecla);
    };
  }, [opcoesPessoaId]);

  useEffect(() => {
    if (!menuAberto) return;
    function fechar(evento: MouseEvent) {
      const alvo = evento.target as HTMLElement | null;
      if (alvo?.closest(".menu-opcoes")) return;
      setMenuAberto(null);
    }
    function tecla(evento: KeyboardEvent) {
      if (evento.key === "Escape") setMenuAberto(null);
    }
    document.addEventListener("mousedown", fechar);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("mousedown", fechar);
      document.removeEventListener("keydown", tecla);
    };
  }, [menuAberto]);

  function irPara(proxima: TelaEvento) {
    const url = proxima === "inicio" ? window.location.pathname : `${window.location.pathname}#${proxima}`;
    window.history.pushState(null, "", url);
    setTela(proxima);
    setEscolha(null);
    setMenuAberto(null);
    setNotificacoesAberto(false);
    setNotificacoesNovas([]);
    window.scrollTo(0, 0);
  }

  async function abrirNotificacoes() {
    setAvisoAberto(false);
    setEditandoAviso(false);
    if (notificacoesAberto) {
      setNotificacoesAberto(false);
      setNotificacoesNovas([]);
      return;
    }
    setNotificacoesAberto(true);
    setNotificacoesNovas(dados?.notificacoes.filter((item) => !item.lida).map((item) => item.id) ?? []);
    if (!dados?.notificacoes.some((item) => !item.lida)) return;
    try {
      const resposta = await fetch(`/api/eventos/${eventoId}/notificacoes`, { method: "POST" });
      const atualizado = (await resposta.json()) as EventoAberto & { erro?: string };
      if (resposta.ok && atualizado.autenticado) aplicar(atualizado, "silencioso");
    } catch {
      setErro("Não foi possível atualizar as notificações. Tente de novo.");
    }
  }

  function abrirNotificacao(destino: DestinoNotificacao) {
    irPara(destino);
  }

  function voltar() {
    if (window.location.hash) {
      window.history.back();
      return;
    }
    irPara("inicio");
  }

  return (
    <main className={dados ? "pagina pagina-larga pagina-app" : "pagina pagina-larga"}>
      <p className="marca">
        <IconeClay nome="festa" tamanho="sm" />
        Organiza Eventos
      </p>

      {estado.fase === "carregando" ? <p className="carregando">Carregando…</p> : null}

      {estado.fase === "ausente" ? (
        <section className="cartao">
          <h1>Evento não encontrado</h1>
          <p className="ajuda">Confira o link ou peça um novo para quem organiza.</p>
          <Link className="botao" href="/">
            Ir para o início
          </Link>
        </section>
      ) : null}

      {estado.fase === "entrada" ? (
        <>
          <h1>{estado.evento.nome}</h1>
          <p className="status-evento-linha">
            <SeloStatusEvento status={estado.evento.status} />
          </p>
          {textoQuandoLocal(estado.evento) ? (
            <p className="quando">
              <IconeClay nome="calendario" tamanho="sm" />
              {textoQuandoLocal(estado.evento)}
            </p>
          ) : null}
          {!eventoAceitaMudanca(estado.evento.status) ? (
            <p className="lead">{textoEventoFechado(estado.evento.status)} Quem já estava na lista ainda consegue ver.</p>
          ) : (
          <p className="lead">
            {estado.nome
              ? `Você entra como ${estado.nome}.`
              : modoEntrada === "cadastrar"
                ? "Informe o telefone e o nome que deve aparecer na lista."
                : "Entre com o telefone para ver quem vai, o churrasco, as compras, as tarefas e as brincadeiras."}
          </p>
          )}
          {!eventoAceitaMudanca(estado.evento.status) ? (
            <div className="acoes">
              <Link className="botao" href="/">
                Meus eventos
              </Link>
              <button className="botao botao-secundario" type="button" onClick={() => void sair()}>
                Entrar com outro telefone
              </button>
            </div>
          ) : estado.nome ? (
            <form className="cartao" onSubmit={entrar}>
              {erro ? (
                <p className="erro" role="alert">
                  {erro}
                </p>
              ) : null}
              <div className="acoes">
                <button className="botao" type="submit" disabled={enviando}>
                  {enviando ? "Entrando…" : "Entrar no evento"}
                </button>
                <button className="botao botao-secundario" type="button" onClick={() => void sair()}>
                  Entrar com outro telefone
                </button>
              </div>
            </form>
          ) : (
            <FormularioEntrada
              modo={modoEntrada}
              telefone={telefone}
              nome={nome}
              erro={erro}
              enviando={enviando}
              textoEntrar="Entrar no evento"
              idPrefixo="evento"
              onTelefone={setTelefone}
              onNome={setNome}
              onModo={(modo) => {
                setErro("");
                setModoEntrada(modo);
              }}
              onSubmit={entrar}
            />
          )}
        </>
      ) : null}

      {dados && !dados.eu.nomeConfirmado ? (
        <>
          <header className="topo-app">
            <h1>{dados.evento.nome}</h1>
            <p className="status-evento-linha">
              <SeloStatusEvento status={dados.evento.status} />
            </p>
            {textoQuandoLocal(dados.evento) ? (
              <p className="quando">
                <IconeClay nome="calendario" tamanho="sm" />
                {textoQuandoLocal(dados.evento)}
              </p>
            ) : null}
          </header>
          <section className="cartao">
            <h2 className="titulo-secao">
              <AvatarClay id={dados.eu.id} nome={dados.eu.nome} />
              Confirme seu nick
            </h2>
            <p className="ajuda">Esse é o nome que aparece na lista. Você pode manter ou corrigir.</p>
            {erro ? (
              <p className="erro" role="alert">
                {erro}
              </p>
            ) : null}
            <form onSubmit={salvarNome}>
              <div className="campo">
                <label htmlFor="nick-pendente">Nick</label>
                <input
                  id="nick-pendente"
                  type="text"
                  value={nomeCorrigido}
                  onChange={(evento) => setNomeCorrigido(evento.target.value)}
                  required
                  maxLength={80}
                />
              </div>
              <div className="acoes">
                <button className="botao" type="submit" disabled={enviando}>
                  {enviando ? "Confirmando…" : "Confirmar nick"}
                </button>
                <button className="botao botao-secundario" type="button" onClick={() => void sair()}>
                  Entrar com outro telefone
                </button>
              </div>
            </form>
          </section>
        </>
      ) : null}

      {dados && dados.eu.nomeConfirmado ? (
        <>
          <header className="topo-app">
            <div className="topo-linha">
              <div className="topo-titulo">
                <h1>{dados.evento.nome}</h1>
                {dados.organizador || dados.aviso ? (
                  <button
                    className={`botao-aviso${avisoAberto ? " aberto" : ""}`}
                    type="button"
                    aria-expanded={avisoAberto}
                    aria-label="Regras do evento"
                    onClick={() => {
                      setNotificacoesAberto(false);
                      setNotificacoesNovas([]);
                      setAvisoAberto((atual) => !atual);
                      setEditandoAviso(false);
                      setAvisoTexto(dados.aviso);
                    }}
                  >
                    <IconeClay nome="aviso" tamanho="sm" />
                  </button>
                ) : null}
                <button
                  className={`botao-aviso botao-notificacoes${notificacoesAberto ? " aberto" : ""}`}
                  type="button"
                  aria-expanded={notificacoesAberto}
                  aria-label={
                    (dados.notificacoes ?? []).some((item) => !item.lida)
                      ? `Notificações, ${(dados.notificacoes ?? []).filter((item) => !item.lida).length} novas`
                      : "Notificações"
                  }
                  onClick={() => void abrirNotificacoes()}
                >
                  <IconeClay nome="notificacao" tamanho="sm" />
                  {(dados.notificacoes ?? []).some((item) => !item.lida) ? (
                    <span className="selo-notificacao">
                      {(dados.notificacoes ?? []).filter((item) => !item.lida).length > 9
                        ? "9+"
                        : (dados.notificacoes ?? []).filter((item) => !item.lida).length}
                    </span>
                  ) : null}
                </button>
              </div>
              <div className="topo-acoes">
                {telaComVoltar(tela) ? (
                  <button className="voltar-tela" type="button" onClick={voltar}>
                    <IconeClay nome="voltar" tamanho="sm" />
                    Voltar
                  </button>
                ) : null}
                <Link className="voltar-tela" href="/">
                  <IconeClay nome="inicio" tamanho="sm" />
                  Meus eventos
                </Link>
              </div>
            </div>
            {tela === "inicio" ? (
              <p className="quem-sou">
                <AvatarClay id={dados.eu.id} nome={dados.eu.nome} tamanho="sm" />
                Você · {dados.eu.nome}
              </p>
            ) : null}
            <p className="status-evento-linha">
              <SeloStatusEvento status={dados.evento.status} />
            </p>
            {textoQuandoLocal(dados.evento) ? (
              <p className="quando">
                <IconeClay nome="calendario" tamanho="sm" />
                <span>{textoQuandoLocal(dados.evento)}</span>
              </p>
            ) : null}
          </header>
          {notificacoesAberto ? (
            <section className="cartao bloco aviso-evento">
              <div className="aviso-evento-topo">
                <h2 className="titulo-secao">
                  <TituloComIcone icone="notificacao">Notificações</TituloComIcone>
                </h2>
                <button
                  className="botao-mini botao-fechar-aviso"
                  type="button"
                  aria-label="Fechar notificações"
                  onClick={() => {
                    setNotificacoesAberto(false);
                    setNotificacoesNovas([]);
                  }}
                >
                  <IconeClay nome="fechar" tamanho="sm" />
                </button>
              </div>
              {(dados.notificacoes ?? []).length === 0 ? (
                <p className="vazio">Nenhuma notificação ainda.</p>
              ) : (
                <ul className="lista lista-notificacoes">
                  {(dados.notificacoes ?? []).map((item) => (
                    <li key={item.id} className={notificacoesNovas.includes(item.id) ? "nova" : undefined}>
                      <button
                        className="link-evento"
                        type="button"
                        onClick={() => abrirNotificacao(item.destino)}
                      >
                        <span>
                          {item.texto}
                          <span className="notificacao-quando">{textoQuandoNotificacao(item.criadoEm)}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ) : null}
          {avisoAberto ? (
            <section className="cartao bloco aviso-evento">
              <div className="aviso-evento-topo">
                <h2 className="titulo-secao">
                  <TituloComIcone icone="aviso">Regras do evento</TituloComIcone>
                </h2>
                <button
                  className="botao-mini botao-fechar-aviso"
                  type="button"
                  aria-label="Fechar regras"
                  onClick={() => {
                    setAvisoAberto(false);
                    setEditandoAviso(false);
                    setAvisoTexto(dados.aviso);
                  }}
                >
                  <IconeClay nome="fechar" tamanho="sm" />
                </button>
              </div>
              {editandoAviso && podeOrganizar ? (
                <form
                  className="mini-form"
                  onSubmit={async (evento) => {
                    evento.preventDefault();
                    if (avisoTexto.length > 4000) {
                      setErro("As regras precisam ter até 4000 caracteres.");
                      return;
                    }
                    const ok = Boolean(await enviar(`/api/eventos/${eventoId}`, "PATCH", { aviso: avisoTexto }));
                    if (ok) {
                      setEditandoAviso(false);
                      setAviso("Regras do evento salvas.");
                    }
                  }}
                >
                  <EditorRico
                    id="aviso-evento"
                    rotulo="Regras e como será o evento"
                    valor={avisoTexto}
                    onChange={setAvisoTexto}
                  />
                  <div className="acoes">
                    <button className="botao botao-secundario" type="submit" disabled={enviando}>
                      Salvar regras
                    </button>
                    <button
                      className="botao botao-secundario"
                      type="button"
                      onClick={() => {
                        setAvisoTexto(dados.aviso);
                        setEditandoAviso(false);
                      }}
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              ) : dados.aviso ? (
                <>
                  <TextoMarkdown texto={dados.aviso} />
                  {podeOrganizar ? (
                    <button
                      className="botao botao-secundario"
                      type="button"
                      onClick={() => {
                        setAvisoTexto(dados.aviso);
                        setEditandoAviso(true);
                      }}
                    >
                      Editar regras
                    </button>
                  ) : null}
                </>
              ) : (
                <>
                  <p className="vazio">Ainda não há regras. Escreva como será o evento.</p>
                  {podeOrganizar ? (
                    <button
                      className="botao botao-secundario"
                      type="button"
                      onClick={() => {
                        setAvisoTexto("");
                        setEditandoAviso(true);
                      }}
                    >
                      Escrever regras
                    </button>
                  ) : null}
                </>
              )}
            </section>
          ) : null}
          {erro ? (
            <p className="erro" role="alert">
              {erro}
            </p>
          ) : null}
          {aviso ? (
            <p className="ok" role="status">
              {aviso}
            </p>
          ) : null}
          {!eventoAberto ? (
            <p className={dados.evento.status === "cancelado" ? "erro aviso-status-evento" : "ok aviso-status-evento"} role="status">
              {textoEventoFechado(dados.evento.status)} As listas ficam só para consulta.
              {dados.organizador ? " Em Ajustes você pode reabrir ou deletar." : ""}
            </p>
          ) : null}

          {tela === "inicio" ? (
            <TelaInicio dados={dados} faltando={faltando} onIr={irPara} mostrarFaltando={eventoAberto} />
          ) : null}

          {tela === "pessoas" ? (
          <section className="cartao bloco" id="presencas">
            <div className="pessoas-cabeca">
              <h2 className="titulo-secao">
                <TituloComIcone icone="pessoas">
                  {`Pessoas · ${dados.participantes.length}${
                    dados.churrasco.pessoasLista !== dados.participantes.length
                      ? ` · ${dados.churrasco.pessoasLista} no churrasco`
                      : ""
                  }`}
                </TituloComIcone>
              </h2>
              <BlocoPagamento
                dados={dados}
                somenteLeitura={!eventoAberto}
                custoTexto={custoTexto}
                chavePixTexto={chavePixTexto}
                enviando={enviando}
                onCustoTexto={setCustoTexto}
                onChavePixTexto={setChavePixTexto}
                onSalvarCusto={async () => {
                  const valor = custoTexto.trim() === "" ? null : dinheiroDaMascara(custoTexto);
                  if ((valor == null && dados.pagamento.custoPorPessoa == null) || (valor != null && valor <= 0)) {
                    setErro("Informe o valor por pessoa, maior que zero.");
                    return false;
                  }
                  const ok = Boolean(
                    await enviar(`/api/eventos/${eventoId}/pagamento`, "PATCH", { custoPorPessoa: valor }),
                  );
                  if (ok) setAviso(valor == null ? "Valor por pessoa removido." : "Valor salvo.");
                  return ok;
                }}
                onSalvarPix={async () => {
                  const chave = chavePixTexto.trim();
                  const ok = Boolean(
                    await enviar(`/api/eventos/${eventoId}/pagamento`, "PATCH", {
                      chavePix: chave === "" ? null : chave,
                    }),
                  );
                  if (ok) setAviso(chave === "" ? "Chave Pix removida." : "Chave Pix salva.");
                  return ok;
                }}
                onCopiarPix={async () => {
                  if (!dados.pagamento.chavePix) return;
                  const ok = await copiarTexto(dados.pagamento.chavePix);
                  if (ok) setAviso("Chave Pix copiada.");
                  else setErro("Não foi possível copiar a chave Pix. Tente de novo.");
                }}
              />
            </div>
            {podeOrganizar ? (
              <div className="pessoas-lista-topo">
                <button
                  className="botao-mini"
                  type="button"
                  onClick={() => setAdicionandoPessoa((atual) => !atual)}
                >
                  {adicionandoPessoa ? "Fechar" : "Adicionar pessoa"}
                </button>
                {adicionandoPessoa ? (
                  <form
                    className="mini-form pessoas-form"
                    onSubmit={async (evento) => {
                      evento.preventDefault();
                      const ok = Boolean(
                        await enviar(`/api/eventos/${eventoId}/participantes`, "POST", {
                          telefone: telefonePessoa,
                          nome: nomePessoa,
                          isento: isentoPessoa,
                          organizador: organizaPessoa && telefonePessoa.trim() !== "",
                        }),
                      );
                      if (ok) {
                        const tinhaTelefone = telefonePessoa.trim() !== "";
                        const vaiOrganizar = organizaPessoa && tinhaTelefone;
                        setTelefonePessoa("");
                        setNomePessoa("");
                        setIsentoPessoa(false);
                        setOrganizaPessoa(false);
                        setAdicionandoPessoa(false);
                        setAviso(
                          vaiOrganizar
                            ? "Pessoa adicionada. Ela confirma o nick e já pode organizar o evento."
                            : tinhaTelefone
                              ? "Pessoa adicionada. Ela confirma o nick quando entrar."
                              : "Pessoa adicionada na lista.",
                        );
                      }
                    }}
                  >
                    <div className="campo">
                      <label htmlFor="nome-pessoa">Nome</label>
                      <input
                        id="nome-pessoa"
                        type="text"
                        value={nomePessoa}
                        onChange={(evento) => setNomePessoa(evento.target.value)}
                        required
                        maxLength={80}
                        placeholder="Como aparece na lista"
                      />
                    </div>
                    <CampoTelefone
                      id="telefone-pessoa"
                      label="Telefone (opcional)"
                      valor={telefonePessoa}
                      onChange={(valor) => {
                        setTelefonePessoa(valor);
                        if (valor.trim() === "") setOrganizaPessoa(false);
                      }}
                      obrigatorio={false}
                    />
                    <label className="opcao" htmlFor="pessoa-isenta">
                      <input
                        id="pessoa-isenta"
                        type="checkbox"
                        checked={isentoPessoa}
                        onChange={(evento) => setIsentoPessoa(evento.target.checked)}
                      />
                      Isento
                    </label>
                    {telefonePessoa.trim() !== "" ? (
                      <label className="opcao" htmlFor="pessoa-organiza">
                        <input
                          id="pessoa-organiza"
                          type="checkbox"
                          checked={organizaPessoa}
                          onChange={(evento) => setOrganizaPessoa(evento.target.checked)}
                        />
                        Também organiza o evento
                      </label>
                    ) : null}
                    <p className="ajuda">
                      Sem telefone, a pessoa entra na lista e no churrasco. Com telefone, ela pode organizar o evento
                      junto. Isento não entra no caixa.
                    </p>
                    <button className="botao botao-secundario" type="submit" disabled={enviando}>
                      Adicionar pessoa
                    </button>
                  </form>
                ) : null}
              </div>
            ) : null}
            {dados.participantes.length === 0 ? (
              <p className="vazio">Ninguém confirmou ainda.</p>
            ) : (
              <ul className="lista">
                {dados.participantes.map((pessoa, indice) => {
                  const detalhe = textoDaPresenca(pessoa);
                  const apoio = [
                    pessoa.id === dados.eu.id ? "você" : "",
                    pessoa.nomeConfirmado ? "" : "falta confirmar",
                    detalhe,
                  ]
                    .filter(Boolean)
                    .join(" · ");
                  const podeTirar = podeOrganizar && pessoa.id !== dados.eu.id;
                  const podeMarcar = podeOrganizar && dados.pagamento.custoPorPessoa != null && !pessoa.isento;
                  const totalOrganizadores = dados.participantes.filter((item) => item.organizador).length;
                  const podeTornarOrganizador = podeOrganizar && pessoa.temTelefone && !pessoa.organizador;
                  const podeTirarOrganizacao = podeOrganizar && pessoa.organizador && totalOrganizadores > 1;
                  return (
                    <li
                      key={pessoa.id}
                      className={`${pessoa.id === dados.eu.id ? "eu" : ""}${opcoesPessoaId === pessoa.id ? " menu-aberto" : ""}`.trim() || undefined}
                    >
                      <div className="pessoa-linha">
                        <span className="pessoa-identidade">
                          <AvatarClay id={pessoa.id} nome={pessoa.nome} />
                          <span className="pessoa-nome">
                            <span>{pessoa.nome}</span>
                            {apoio ? <span className="pessoa-apoio">{apoio}</span> : null}
                          </span>
                        </span>
                        <div className="pessoa-acoes">
                          {pessoa.organizador ? <span className="selo-organiza">Organiza</span> : null}
                          {pessoa.isento ? (
                            <span className="selo-isento">Isento</span>
                          ) : dados.pagamento.custoPorPessoa != null ? (
                            <span className={pessoa.pago ? "selo-pago" : "selo-falta"}>
                              {pessoa.pago ? "Pago" : "Falta pagar"}
                            </span>
                          ) : null}
                          {podeMarcar ? (
                            <button
                              className="botao-mini"
                              type="button"
                              disabled={enviando}
                              aria-label={
                                pessoa.pago ? `Desfazer pagamento de ${pessoa.nome}` : `Marcar ${pessoa.nome} como pago`
                              }
                              onClick={() => void enviar(`/api/eventos/${eventoId}/participantes/${pessoa.id}`, "PATCH", {
                                pago: !pessoa.pago,
                              })}
                            >
                              {pessoa.pago ? "Desfazer" : "Marcar pago"}
                            </button>
                          ) : null}
                          {podeOrganizar ? (
                            <div className="pessoa-menu">
                              <button
                                className={`botao-mini botao-opcoes${opcoesPessoaId === pessoa.id ? " aberta" : ""}`}
                                type="button"
                                aria-expanded={opcoesPessoaId === pessoa.id}
                                aria-haspopup="menu"
                                aria-label={`Opções de ${pessoa.nome}`}
                                onClick={() =>
                                  setOpcoesPessoaId((atual) => (atual === pessoa.id ? null : pessoa.id))
                                }
                              >
                                <IconeClay nome="mais" tamanho="sm" />
                              </button>
                              {opcoesPessoaId === pessoa.id ? (
                                <div
                                  className={`pessoa-dropdown${indice === dados.participantes.length - 1 ? " acima" : ""}`}
                                  role="menu"
                                >
                                  <button
                                    type="button"
                                    role="menuitem"
                                    disabled={enviando}
                                    onClick={() => {
                                      setOpcoesPessoaId(null);
                                      void enviar(`/api/eventos/${eventoId}/participantes/${pessoa.id}`, "PATCH", {
                                        isento: !pessoa.isento,
                                      });
                                    }}
                                  >
                                    {pessoa.isento ? "Tirar isento" : "Marcar isento"}
                                  </button>
                                  {podeTornarOrganizador ? (
                                    <button
                                      type="button"
                                      role="menuitem"
                                      disabled={enviando}
                                      onClick={() => {
                                        setOpcoesPessoaId(null);
                                        void enviar(`/api/eventos/${eventoId}/participantes/${pessoa.id}`, "PATCH", {
                                          organizador: true,
                                        }).then((ok) => {
                                          if (ok) setAviso(`${pessoa.nome} agora organiza o evento.`);
                                        });
                                      }}
                                    >
                                      Tornar organizador
                                    </button>
                                  ) : null}
                                  {podeTirarOrganizacao ? (
                                    <button
                                      type="button"
                                      role="menuitem"
                                      disabled={enviando}
                                      onClick={() => {
                                        setOpcoesPessoaId(null);
                                        void enviar(`/api/eventos/${eventoId}/participantes/${pessoa.id}`, "PATCH", {
                                          organizador: false,
                                        }).then((ok) => {
                                          if (ok) setAviso(`${pessoa.nome} não organiza mais o evento.`);
                                        });
                                      }}
                                    >
                                      Tirar da organização
                                    </button>
                                  ) : null}
                                  {podeTirar ? (
                                    <button
                                      className="perigo"
                                      type="button"
                                      role="menuitem"
                                      disabled={enviando}
                                      onClick={() => {
                                        setOpcoesPessoaId(null);
                                        setTirandoId(pessoa.id);
                                      }}
                                    >
                                      Tirar da lista
                                    </button>
                                  ) : null}
                                </div>
                              ) : null}
                            </div>
                          ) : null}
                        </div>
                      </div>
                      {tirandoId === pessoa.id ? (
                        <div className="acoes">
                          <p className="ajuda">
                            {pessoa.nome} sai da lista. O que essa pessoa tinha assumido fica livre de novo.
                          </p>
                          <button
                            className="botao"
                            type="button"
                            disabled={enviando}
                            onClick={async () => {
                              const ok = Boolean(
                                await enviar(`/api/eventos/${eventoId}/participantes/${pessoa.id}`, "DELETE"),
                              );
                              if (ok) setAviso(`${pessoa.nome} saiu da lista.`);
                            }}
                          >
                            {enviando ? "Tirando…" : "Tirar da lista"}
                          </button>
                          <button
                            className="botao botao-secundario"
                            type="button"
                            onClick={() => setTirandoId(null)}
                          >
                            Manter na lista
                          </button>
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
          ) : null}

          {tela === "churrasco" ? (
          <BlocoChurrasco
            plano={dados.churrasco}
            organizador={podeOrganizar}
            enviando={enviando}
            onSalvar={async (pessoas, bebemCerveja, precos: PrecosChurrasco) => {
              const ok = Boolean(await enviar(`/api/eventos/${eventoId}/churrasco`, "PATCH", {
                pessoas,
                bebemCerveja,
                precos,
              }));
              if (ok) setAviso("Cálculo do churrasco atualizado.");
              return ok;
            }}
            onLevarParaLista={async () => {
              const ok = Boolean(await enviar(`/api/eventos/${eventoId}/churrasco/lista`, "POST"));
              if (ok) {
                setAviso("Itens do churrasco colocados na lista de compras.");
                irPara("compras");
              }
              return ok;
            }}
          />
          ) : null}

          {tela === "compras" ? (
          <section className="cartao bloco" id="compras">
            <h2 className="titulo-secao">
              <TituloComIcone icone="compras">Compras</TituloComIcone>
            </h2>
            {podeOrganizar ? (
              <details className="recolhido">
                <summary>Adicionar item</summary>
                <form
                  className="mini-form"
                  onSubmit={async (evento) => {
                    evento.preventDefault();
                    const ok = Boolean(await enviar(`/api/eventos/${eventoId}/itens`, "POST", {
                      nome: nomeItem,
                      quantidade: quantidadeItem,
                      observacao: observacaoItem,
                    }));
                    if (ok) {
                      setNomeItem("");
                      setQuantidadeItem("");
                      setObservacaoItem("");
                      setAviso("Item adicionado.");
                    }
                  }}
                >
                  <div className="campo">
                    <label htmlFor="nome-item">Novo item</label>
                    <input
                      id="nome-item"
                      type="text"
                      value={nomeItem}
                      onChange={(evento) => setNomeItem(evento.target.value)}
                      required
                      maxLength={80}
                      placeholder="Gelo"
                    />
                  </div>
                  <div className="campo">
                    <label htmlFor="quantidade-item">Quantidade (opcional)</label>
                    <input
                      id="quantidade-item"
                      type="text"
                      value={quantidadeItem}
                      onChange={(evento) => setQuantidadeItem(evento.target.value)}
                      maxLength={40}
                      placeholder="2 sacos"
                    />
                  </div>
                  <div className="campo">
                    <label htmlFor="observacao-item">Observação (opcional)</label>
                    <input
                      id="observacao-item"
                      type="text"
                      value={observacaoItem}
                      onChange={(evento) => setObservacaoItem(evento.target.value)}
                      maxLength={140}
                    />
                  </div>
                  <button className="botao botao-secundario" type="submit" disabled={enviando}>
                    Adicionar item
                  </button>
                </form>
              </details>
            ) : null}

            {dados.itens.length === 0 ? (
              <p className="vazio">Nenhum item de compra ainda.</p>
            ) : (
              <>
              <p className="lista-resumo">
                {textoContagem(dados.itens.length, "item", "itens")}
                {` · ${dados.itens.filter((item) => !item.compraFeita && item.compradores.length === 0).length} sem comprador`}
              </p>
              <div className="pilha">
                {[...dados.itens].sort((a, b) => pesoItem(a) - pesoItem(b)).map((item, indice, lista) => (
                  <CartaoItem
                    key={item.id}
                    item={item}
                    eu={dados.eu}
                    organizador={podeOrganizar}
                    encerrado={!eventoAberto}
                    participantes={dados.participantes}
                    escolha={escolha}
                    setEscolha={setEscolha}
                    menuAberto={menuAberto === `item-${item.id}`}
                    setMenuAberto={(aberto) => setMenuAberto(aberto ? `item-${item.id}` : null)}
                    acima={indice === lista.length - 1}
                    enviando={enviando}
                    onPapel={async (ativo, participanteId) => {
                      const ok = Boolean(await enviar(
                        `/api/eventos/${eventoId}/itens/${item.id}/papel`,
                        ativo ? "POST" : "DELETE",
                        participanteId ? { participanteId } : {},
                      ));
                      if (ok) {
                        setEscolha(null);
                        const pessoa = participanteId
                          ? dados.participantes.find((atual) => atual.id === participanteId)
                          : null;
                        if (!ativo && participanteId) {
                          setAviso(pessoa ? `${pessoa.nome} saiu de ${item.nome}.` : "Responsável removido.");
                        } else if (!ativo) {
                          setAviso(`Você não vai mais comprar ${item.nome}.`);
                        } else if (pessoa) {
                          setAviso(`${pessoa.nome} vai comprar ${item.nome}.`);
                        } else {
                          setAviso(`Você vai comprar ${item.nome}.`);
                        }
                      }
                    }}
                    onFeito={async (feito) => {
                      const ok = Boolean(
                        await enviar(`/api/eventos/${eventoId}/itens/${item.id}/feito`, "POST", { feito }),
                      );
                      if (ok) {
                        setAviso(feito ? `Compra de ${item.nome} marcada como feita.` : `Compra de ${item.nome} reaberta.`);
                      }
                    }}
                    onSalvar={async (nome, quantidade, observacao) => {
                      const ok = Boolean(
                        await enviar(`/api/eventos/${eventoId}/itens/${item.id}`, "PATCH", {
                          nome,
                          quantidade,
                          observacao,
                        }),
                      );
                      if (ok) setAviso("Item atualizado.");
                      return ok;
                    }}
                    onRemover={async () => {
                      const ok = Boolean(await enviar(`/api/eventos/${eventoId}/itens/${item.id}`, "DELETE"));
                      if (ok) setAviso("Item removido.");
                    }}
                  />
                ))}
              </div>
              </>
            )}
          </section>
          ) : null}

          {tela === "compras" ? (
            <BlocoNotasCompra
              eventoId={eventoId}
              notas={dados.notas ?? []}
              eu={dados.eu}
              organizador={podeOrganizar}
              somenteLeitura={!eventoAberto}
              enviando={enviando}
              onGuardar={async (nomeNota, fotoNota) => {
                const corpo = new FormData();
                corpo.set("nome", nomeNota);
                corpo.set("foto", fotoNota, "nota.jpg");
                const ok = Boolean(await enviarFormulario(`/api/eventos/${eventoId}/notas`, corpo));
                if (ok) setAviso("Nota guardada.");
                return ok;
              }}
              onRemover={async (notaId) => {
                const ok = Boolean(await enviar(`/api/eventos/${eventoId}/notas/${notaId}`, "DELETE"));
                if (ok) setAviso("Nota tirada.");
              }}
            />
          ) : null}

          {tela === "tarefas" ? (
          <section className="cartao bloco" id="tarefas">
            <h2 className="titulo-secao">
              <TituloComIcone icone="tarefas">Tarefas</TituloComIcone>
            </h2>
            {podeOrganizar ? (
              <details className="recolhido">
                <summary>Adicionar tarefa</summary>
                <form
                  className="mini-form"
                  onSubmit={async (evento) => {
                    evento.preventDefault();
                    const ok = Boolean(await enviar(`/api/eventos/${eventoId}/tarefas`, "POST", { titulo: tituloTarefa }));
                    if (ok) {
                      setTituloTarefa("");
                      setAviso("Tarefa adicionada.");
                    }
                  }}
                >
                  <div className="campo">
                    <label htmlFor="titulo-tarefa">Nova tarefa</label>
                    <input
                      id="titulo-tarefa"
                      type="text"
                      value={tituloTarefa}
                      onChange={(evento) => setTituloTarefa(evento.target.value)}
                      required
                      maxLength={80}
                      placeholder="Buscar o som"
                    />
                  </div>
                  <button className="botao botao-secundario" type="submit" disabled={enviando}>
                    Adicionar tarefa
                  </button>
                </form>
              </details>
            ) : null}

            {dados.tarefas.length === 0 ? (
              <p className="vazio">Nenhuma tarefa ainda.</p>
            ) : (
              <>
              <p className="lista-resumo">
                {textoContagem(dados.tarefas.length, "tarefa", "tarefas")}
                {` · ${dados.tarefas.filter((tarefa) => !tarefa.feita && tarefa.responsaveis.length === 0).length} sem ninguém`}
                {dados.tarefas.some((tarefa) => tarefa.feita)
                  ? ` · ${textoContagem(dados.tarefas.filter((tarefa) => tarefa.feita).length, "feita", "feitas")}`
                  : ""}
              </p>
              <div className="pilha">
                {[...dados.tarefas].sort((a, b) => pesoTarefa(a) - pesoTarefa(b)).map((tarefa, indice, lista) => (
                  <CartaoTarefa
                    key={tarefa.id}
                    tarefa={tarefa}
                    eu={dados.eu}
                    organizador={podeOrganizar}
                    encerrado={!eventoAberto}
                    participantes={dados.participantes}
                    escolha={escolha}
                    setEscolha={setEscolha}
                    menuAberto={menuAberto === `tarefa-${tarefa.id}`}
                    setMenuAberto={(aberto) => setMenuAberto(aberto ? `tarefa-${tarefa.id}` : null)}
                    acima={indice === lista.length - 1}
                    enviando={enviando}
                    onPapel={async (ativo, participanteId) => {
                      const ok = Boolean(await enviar(
                        `/api/eventos/${eventoId}/tarefas/${tarefa.id}/papel`,
                        ativo ? "POST" : "DELETE",
                        participanteId ? { participanteId } : {},
                      ));
                      if (ok) {
                        setEscolha(null);
                        const pessoa = participanteId
                          ? dados.participantes.find((atual) => atual.id === participanteId)
                          : null;
                        if (!ativo && participanteId) {
                          setAviso(pessoa ? `${pessoa.nome} saiu da tarefa de ${tarefa.titulo}.` : "Responsável removido.");
                        } else if (!ativo) {
                          setAviso(`Você saiu da tarefa de ${tarefa.titulo}.`);
                        } else if (pessoa) {
                          setAviso(`${pessoa.nome} ficou com a tarefa de ${tarefa.titulo}.`);
                        } else {
                          setAviso(`Você ficou com a tarefa de ${tarefa.titulo}.`);
                        }
                      }
                    }}
                    onFeito={async (feita) => {
                      const ok = Boolean(
                        await enviar(`/api/eventos/${eventoId}/tarefas/${tarefa.id}/feito`, "POST", { feita }),
                      );
                      if (ok) setAviso(feita ? `Tarefa feita: ${tarefa.titulo}.` : `Tarefa reaberta: ${tarefa.titulo}.`);
                    }}
                    onSalvar={async (titulo) => {
                      const ok = Boolean(
                        await enviar(`/api/eventos/${eventoId}/tarefas/${tarefa.id}`, "PATCH", { titulo }),
                      );
                      if (ok) setAviso("Tarefa atualizada.");
                      return ok;
                    }}
                    onRemover={async () => {
                      const ok = Boolean(await enviar(`/api/eventos/${eventoId}/tarefas/${tarefa.id}`, "DELETE"));
                      if (ok) setAviso("Tarefa removida.");
                    }}
                  />
                ))}
              </div>
              </>
            )}
          </section>
          ) : null}

          {tela === "brincadeiras" ? (
          <BlocoBrincadeiras
            brincadeiras={dados.brincadeiras}
            eu={dados.eu}
            organizador={podeOrganizar}
            somenteLeitura={!eventoAberto}
            enviando={enviando}
            onAdicionar={async (nomeBrincadeira, urlBrincadeira) => {
              const ok = Boolean(
                await enviar(`/api/eventos/${eventoId}/brincadeiras`, "POST", {
                  nome: nomeBrincadeira,
                  url: urlBrincadeira,
                }),
              );
              if (ok) setAviso("Brincadeira adicionada.");
              return ok;
            }}
            onVotar={async (brincadeiraId, ativo) => {
              const ok = Boolean(
                await enviar(
                  `/api/eventos/${eventoId}/brincadeiras/${brincadeiraId}/voto`,
                  ativo ? "POST" : "DELETE",
                ),
              );
              if (ok) setAviso(ativo ? "Voto registrado. Essa brincadeira fica para lembrar." : "Voto retirado.");
            }}
            onRemover={async (brincadeiraId) => {
              const ok = Boolean(await enviar(`/api/eventos/${eventoId}/brincadeiras/${brincadeiraId}`, "DELETE"));
              if (ok) setAviso("Brincadeira removida.");
            }}
          />
          ) : null}

          {tela === "mais" ? (
            <TelaMais organizador={dados.organizador} onIr={irPara} />
          ) : null}

          {tela === "compartilhar" ? (
          <section className="cartao bloco">
            <h2 className="titulo-secao">
              <TituloComIcone icone="compartilhar">Compartilhar</TituloComIcone>
            </h2>
            <p className="ajuda">Copie o link ou o resumo e cole no WhatsApp.</p>
            <p className="link-copiado">{linkEvento.split("#")[0]}</p>
            <button
              className="botao botao-secundario"
              type="button"
              onClick={async () => {
                const ok = await copiarTexto(window.location.href.split("#")[0]);
                if (ok) setAviso("Link copiado.");
                else setErro("Não foi possível copiar o link. Tente de novo.");
              }}
            >
              Copiar link
            </button>
            <pre className="resumo-grupo">{textoResumo}</pre>
            <button
              className="botao botao-secundario"
              type="button"
              onClick={async () => {
                const ok = await copiarTexto(textoResumo);
                if (ok) setAviso("Resumo copiado.");
                else setErro("Não foi possível copiar o resumo. Tente de novo.");
              }}
            >
              Copiar resumo
            </button>
          </section>
          ) : null}

          {tela === "ajustes" && dados.organizador ? (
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
                      onChange={(evento) => setNomeEvento(evento.target.value)}
                      required
                      maxLength={80}
                    />
                  </div>
                  <button className="botao botao-secundario" type="submit" disabled={enviando}>
                    Salvar nome do evento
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
                  <CamposQuando idPrefixo="evento" valor={quandoEvento} onChange={setQuandoEvento} />
                  <button className="botao botao-secundario" type="submit" disabled={enviando}>
                    Salvar quando e onde
                  </button>
                </form>
                <div className="acoes-status">
                  <p className="ajuda">Mude o status conforme o evento anda.</p>
                  {dados.evento.status !== "planejando" ? (
                    <button
                      className="botao botao-secundario"
                      type="button"
                      disabled={enviando}
                      onClick={() => void mudarStatus("planejando", "O evento voltou para planejamento.")}
                    >
                      Marcar como planejando
                    </button>
                  ) : null}
                  {dados.evento.status !== "acontecendo" ? (
                    <button
                      className="botao"
                      type="button"
                      disabled={enviando}
                      onClick={() => void mudarStatus("acontecendo", "O evento está acontecendo.")}
                    >
                      Marcar como acontecendo
                    </button>
                  ) : null}
                  {acaoGestao === "encerrar" ? (
                    <>
                      <p className="ajuda">O evento fica finalizado. As listas ficam só para consulta.</p>
                      <button
                        className="botao"
                        type="button"
                        disabled={enviando}
                        onClick={() => void mudarStatus("finalizado", "O evento foi encerrado.")}
                      >
                        {enviando ? "Encerrando…" : "Confirmar encerramento"}
                      </button>
                      <button className="botao botao-secundario" type="button" onClick={() => setAcaoGestao(null)}>
                        Manter o evento aberto
                      </button>
                    </>
                  ) : (
                    <button className="botao botao-secundario" type="button" onClick={() => setAcaoGestao("encerrar")}>
                      Encerrar evento
                    </button>
                  )}
                  {acaoGestao === "cancelar" ? (
                    <>
                      <p className="ajuda">O grupo vê que o evento foi cancelado. Dá para reabrir depois.</p>
                      <button
                        className="botao"
                        type="button"
                        disabled={enviando}
                        onClick={() => void mudarStatus("cancelado", "O evento foi cancelado.")}
                      >
                        {enviando ? "Cancelando…" : "Confirmar cancelamento"}
                      </button>
                      <button className="botao botao-secundario" type="button" onClick={() => setAcaoGestao(null)}>
                        Manter o evento
                      </button>
                    </>
                  ) : (
                    <button className="botao botao-secundario" type="button" onClick={() => setAcaoGestao("cancelar")}>
                      Cancelar evento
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
                      onClick={() => void mudarStatus("planejando", "O evento voltou para planejamento.")}
                    >
                      {enviando ? "Reabrindo…" : "Confirmar reabertura"}
                    </button>
                    <button className="botao botao-secundario" type="button" onClick={() => setAcaoGestao(null)}>
                      Manter encerrado
                    </button>
                  </>
                ) : (
                  <button className="botao" type="button" onClick={() => setAcaoGestao("reabrir")}>
                    Reabrir evento
                  </button>
                )}
              </div>
            )}
            <div className="acoes-status">
              {acaoGestao === "deletar" ? (
                <>
                  <p className="ajuda">O evento some da lista de todo mundo. Isso não tem volta.</p>
                  <button className="botao botao-perigo" type="button" disabled={enviando} onClick={() => void deletarEvento()}>
                    {enviando ? "Deletando…" : "Confirmar exclusão"}
                  </button>
                  <button className="botao botao-secundario" type="button" onClick={() => setAcaoGestao(null)}>
                    Manter o evento
                  </button>
                </>
              ) : (
                <button className="botao botao-perigo" type="button" onClick={() => setAcaoGestao("deletar")}>
                  Deletar evento
                </button>
              )}
            </div>
          </section>
          ) : null}

          {tela === "ajustes" && !dados.organizador ? (
            <TelaMais organizador={false} onIr={irPara} />
          ) : null}

          {tela === "eu" ? (
          <section className="cartao bloco">
            <h2 className="titulo-secao">
              <TituloComIcone icone="eu">Minha participação</TituloComIcone>
            </h2>
            <p className="quem-sou">
              <AvatarClay id={dados.eu.id} nome={dados.eu.nome} />
              {dados.eu.nome}
            </p>
            {dados.organizador ? <p className="ok">Você organiza este evento.</p> : null}
            {dados.eu.isento ? (
              <p className="ok">Você está isento neste evento.</p>
            ) : dados.pagamento.custoPorPessoa != null ? (
              <p className={dados.eu.pago ? "ok" : "vazio"}>
                {dados.eu.pago
                  ? `Seu pagamento de ${formatarDinheiro(dados.pagamento.custoPorPessoa)} está ok.`
                  : `Falta pagar ${formatarDinheiro(dados.pagamento.custoPorPessoa)}.`}
              </p>
            ) : null}
            {dados.pagamento.chavePix && !dados.eu.pago && !dados.eu.isento ? (
              <div className="pix-chave">
                <div>
                  <p className="pagamento-valor">Pix para pagar</p>
                  <p className="pix-valor">{dados.pagamento.chavePix}</p>
                </div>
                <button
                  className="botao-mini"
                  type="button"
                  onClick={async () => {
                    const ok = await copiarTexto(dados.pagamento.chavePix ?? "");
                    if (ok) setAviso("Chave Pix copiada.");
                    else setErro("Não foi possível copiar a chave Pix. Tente de novo.");
                  }}
                >
                  Copiar chave
                </button>
              </div>
            ) : null}
            {eventoAberto ? (
            <details className="recolhido">
              <summary>Meus dados no churrasco</summary>
              <form
                className="mini-form dados-churrasco"
                onSubmit={async (evento) => {
                  evento.preventDefault();
                  const ok = Boolean(
                    await enviar(`/api/eventos/${eventoId}/perfil`, "PATCH", corpoDaPresenca(presencaEu)),
                  );
                  if (ok) setAviso("Seus dados do churrasco foram atualizados.");
                }}
              >
                <CamposPresenca idPrefixo="eu" valor={presencaEu} onChange={setPresencaEu} />
                <button className="botao botao-secundario" type="submit" disabled={enviando}>
                  Salvar meus dados
                </button>
              </form>
            </details>
            ) : null}
            {editandoNome && eventoAberto ? (
              <form onSubmit={salvarNome}>
                <div className="campo">
                  <label htmlFor="nome-corrigido">Corrigir nome</label>
                  <input
                    id="nome-corrigido"
                    type="text"
                    value={nomeCorrigido}
                    onChange={(evento) => setNomeCorrigido(evento.target.value)}
                    required
                    maxLength={80}
                  />
                </div>
                <div className="acoes">
                  <button className="botao" type="submit" disabled={enviando}>
                    {enviando ? "Salvando…" : "Salvar nome"}
                  </button>
                  <button
                    className="botao botao-secundario"
                    type="button"
                    onClick={() => {
                      setEditandoNome(false);
                      setNomeCorrigido(dados.eu.nome);
                    }}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            ) : (
              <div className="acoes">
                {eventoAberto ? (
                <button className="botao botao-secundario" type="button" onClick={() => setEditandoNome(true)}>
                  Corrigir meu nome
                </button>
                ) : null}
                {saindoLista ? (
                  <>
                    {dados.organizador && dados.participantes.filter((pessoa) => pessoa.organizador).length <= 1 ? (
                      <>
                        <p className="ajuda">Antes de sair, coloque outra pessoa para organizar o evento.</p>
                        <button
                          className="botao botao-secundario"
                          type="button"
                          onClick={() => setSaindoLista(false)}
                        >
                          Continuar na lista
                        </button>
                      </>
                    ) : (
                      <>
                        <p className="ajuda">Você sai da lista. O que você tinha assumido fica livre de novo.</p>
                        <button className="botao" type="button" disabled={enviando} onClick={() => void sairDaLista()}>
                          {enviando ? "Saindo…" : "Sair da lista"}
                        </button>
                        <button
                          className="botao botao-secundario"
                          type="button"
                          onClick={() => setSaindoLista(false)}
                        >
                          Continuar na lista
                        </button>
                      </>
                    )}
                  </>
                ) : (
                  <button className="botao botao-secundario" type="button" onClick={() => setSaindoLista(true)}>
                    Não vou mais
                  </button>
                )}
                <button className="botao botao-secundario" type="button" onClick={() => void sair()}>
                  Entrar com outro telefone
                </button>
                <Link className="botao botao-secundario" href="/">
                  Meus eventos
                </Link>
              </div>
            )}
          </section>
          ) : null}

          <nav className="barra-app" aria-label="Telas do evento">
            {ABAS_APP.map((aba) => (
              <button
                key={aba.id}
                type="button"
                className={abaDaTela(tela) === aba.id ? "ativa" : undefined}
                aria-current={abaDaTela(tela) === aba.id ? "page" : undefined}
                onClick={() => irPara(aba.id)}
              >
                <IconeClay nome={aba.icone} tamanho="sm" />
                {aba.rotulo}
              </button>
            ))}
          </nav>
        </>
      ) : null}
    </main>
  );
}

function CartaoItem({
  item,
  eu,
  organizador,
  encerrado,
  participantes,
  escolha,
  setEscolha,
  menuAberto,
  setMenuAberto,
  acima,
  enviando,
  onPapel,
  onFeito,
  onSalvar,
  onRemover,
}: {
  item: ItemPublico;
  eu: PessoaPublica;
  organizador: boolean;
  encerrado: boolean;
  participantes: PessoaPublica[];
  escolha: string | null;
  setEscolha: (valor: string | null) => void;
  menuAberto: boolean;
  setMenuAberto: (aberto: boolean) => void;
  acima: boolean;
  enviando: boolean;
  onPapel: (ativo: boolean, participanteId?: string) => Promise<void>;
  onFeito: (feito: boolean) => Promise<void>;
  onSalvar: (nome: string, quantidade: string, observacao: string) => Promise<boolean>;
  onRemover: () => Promise<void>;
}) {
  const euCompro = item.compradores.some((pessoa) => pessoa.id === eu.id);
  const [removendo, setRemovendo] = useState(false);
  const [editando, setEditando] = useState(false);
  const [nome, setNome] = useState(item.nome);
  const [quantidade, setQuantidade] = useState(item.quantidade ?? "");
  const [observacao, setObservacao] = useState(item.observacao ?? "");
  const escolhaCompra = `comprar-${item.id}`;

  useEffect(() => {
    if (editando) return;
    setNome(item.nome);
    setQuantidade(item.quantidade ?? "");
    setObservacao(item.observacao === "Sugerido pelo cálculo do churrasco" ? "" : (item.observacao ?? ""));
  }, [editando, item.nome, item.quantidade, item.observacao]);

  if (editando) {
    return (
      <article className="item item-compra">
        <form
          className="item-edicao"
          onSubmit={async (evento) => {
            evento.preventDefault();
            const ok = await onSalvar(nome, quantidade, observacao);
            if (ok) setEditando(false);
          }}
        >
          <div className="campo">
            <label htmlFor={`editar-nome-${item.id}`}>Nome do item</label>
            <input
              id={`editar-nome-${item.id}`}
              type="text"
              value={nome}
              onChange={(evento) => setNome(evento.target.value)}
              required
              maxLength={80}
            />
          </div>
          <div className="campo">
            <label htmlFor={`editar-quantidade-${item.id}`}>Quantidade (opcional)</label>
            <input
              id={`editar-quantidade-${item.id}`}
              type="text"
              value={quantidade}
              onChange={(evento) => setQuantidade(evento.target.value)}
              maxLength={40}
            />
          </div>
          <div className="campo">
            <label htmlFor={`editar-observacao-${item.id}`}>Observação (opcional)</label>
            <input
              id={`editar-observacao-${item.id}`}
              type="text"
              value={observacao}
              onChange={(evento) => setObservacao(evento.target.value)}
              maxLength={140}
            />
          </div>
          <div className="acoes">
            <button className="botao botao-secundario" type="submit" disabled={enviando}>
              {enviando ? "Salvando…" : "Salvar item"}
            </button>
            <button
              className="botao botao-secundario"
              type="button"
              onClick={() => {
                setEditando(false);
                setNome(item.nome);
                setQuantidade(item.quantidade ?? "");
                setObservacao(item.observacao === "Sugerido pelo cálculo do churrasco" ? "" : (item.observacao ?? ""));
              }}
            >
              Cancelar
            </button>
          </div>
        </form>
      </article>
    );
  }

  return (
    <article className={`item item-compra${item.compraFeita ? " item-feito" : ""}${menuAberto ? " menu-aberto" : ""}`}>
      <div className="item-cabeca">
        <div className="item-titulo">
          <div className="item-linha-nome">
            <h3>{item.nome}</h3>
            {item.quantidade ? <p className="item-qtd">{item.quantidade}</p> : null}
          </div>
          {item.observacao && item.observacao !== "Sugerido pelo cálculo do churrasco" ? (
            <p className="item-nota">{item.observacao}</p>
          ) : null}
          {item.compraFeita || item.compradores.length === 0 ? (
            item.compraFeita ? (
              <p className="item-estado">Compra feita</p>
            ) : (
              <p className="pendente">Falta alguém comprar</p>
            )
          ) : null}
        </div>
        {organizador ? (
          <MenuMais
            aberto={menuAberto}
            acima={acima}
            rotulo={`Opções de ${item.nome}`}
            onToggle={() => setMenuAberto(!menuAberto)}
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuAberto(false);
                setEscolha(null);
                setRemovendo(false);
                setNome(item.nome);
                setQuantidade(item.quantidade ?? "");
                setObservacao(item.observacao === "Sugerido pelo cálculo do churrasco" ? "" : (item.observacao ?? ""));
                setEditando(true);
              }}
            >
              Editar item
            </button>
            {item.compraFeita ? null : (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuAberto(false);
                  setRemovendo(false);
                  setEscolha(escolha === escolhaCompra ? null : escolhaCompra);
                }}
              >
                Colocar alguém para comprar
              </button>
            )}
            <button
              className="perigo"
              type="button"
              role="menuitem"
              disabled={enviando}
              onClick={() => {
                setMenuAberto(false);
                setEscolha(null);
                setRemovendo(true);
              }}
            >
              Remover item
            </button>
          </MenuMais>
        ) : null}
      </div>
      {item.compradores.length > 0 ? (
        <ul className="nomes">
          {item.compradores.map((pessoa) => (
            <li key={pessoa.id} className={pessoa.id === eu.id ? "eu" : undefined}>
              <span className="pessoa-identidade">
                <AvatarClay id={pessoa.id} nome={pessoa.nome} tamanho="sm" />
                {pessoa.id === eu.id ? `Você · ${pessoa.nome}` : pessoa.nome}
              </span>
              {organizador && !item.compraFeita ? (
                <button
                  className="botao-mini"
                  type="button"
                  onClick={() => void onPapel(false, pessoa.id)}
                  disabled={enviando}
                  aria-label={`Tirar ${pessoa.nome} da compra de ${item.nome}`}
                >
                  Tirar
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
      {!encerrado && (!item.compraFeita || organizador || euCompro) ? (
        <div className="linha-acoes item-acoes-compactas">
          {item.compraFeita ? null : (
            <button
              className={`botao-mini${euCompro ? " botao-mini-quiet" : " botao-assumir"}`}
              type="button"
              onClick={() => void onPapel(!euCompro)}
              disabled={enviando}
              aria-label={`${euCompro ? "Não vou comprar" : "Eu compro"} ${item.nome}`}
            >
              {euCompro ? "Não vou comprar" : "Eu compro"}
            </button>
          )}
          {organizador || euCompro ? (
            <button
              className={`botao-mini ${item.compraFeita ? "botao-mini-apoio" : "botao-mini-feito"}`}
              type="button"
              onClick={() => void onFeito(!item.compraFeita)}
              disabled={enviando}
            >
              {item.compraFeita ? "Reabrir" : "Marcar feito"}
            </button>
          ) : null}
        </div>
      ) : null}

      {escolha === escolhaCompra && !item.compraFeita ? (
        <div className="item-escolha">
          <p className="ajuda">Toque no nome de quem vai comprar.</p>
          <EscolhaPessoas
            participantes={participantes}
            ocupados={item.compradores}
            enviando={enviando}
            onEscolher={(participanteId) => onPapel(true, participanteId)}
          />
          <button className="botao-mini" type="button" onClick={() => setEscolha(null)}>
            Fechar
          </button>
        </div>
      ) : null}

      {removendo ? (
        <div className="item-confirma">
          <p className="ajuda">Esse item sai da lista de compras.</p>
          <div className="linha-acoes">
            <button className="botao-mini perigo" type="button" disabled={enviando} onClick={() => void onRemover()}>
              {enviando ? "Removendo…" : "Remover item"}
            </button>
            <button className="botao-mini" type="button" onClick={() => setRemovendo(false)}>
              Manter item
            </button>
          </div>
        </div>
      ) : null}
    </article>
  );
}

function EscolhaPessoas({
  participantes,
  ocupados,
  enviando,
  onEscolher,
}: {
  participantes: PessoaPublica[];
  ocupados: PessoaPublica[];
  enviando: boolean;
  onEscolher: (participanteId: string) => Promise<void>;
}) {
  const disponiveis = participantes.filter((pessoa) => !ocupados.some((atual) => atual.id === pessoa.id));
  return (
    <div className="escolha">
      {disponiveis.length === 0 ? <p className="ajuda">Todo mundo da lista já está aqui.</p> : null}
      {disponiveis.map((pessoa) => (
        <button
          key={pessoa.id}
          className="botao-mini"
          type="button"
          disabled={enviando}
          onClick={() => void onEscolher(pessoa.id)}
        >
          <AvatarClay id={pessoa.id} nome={pessoa.nome} tamanho="sm" />
          {pessoa.nome}
        </button>
      ))}
    </div>
  );
}

function CartaoTarefa({
  tarefa,
  eu,
  organizador,
  encerrado,
  participantes,
  escolha,
  setEscolha,
  menuAberto,
  setMenuAberto,
  acima,
  enviando,
  onPapel,
  onFeito,
  onSalvar,
  onRemover,
}: {
  tarefa: TarefaPublica;
  eu: PessoaPublica;
  organizador: boolean;
  encerrado: boolean;
  participantes: PessoaPublica[];
  escolha: string | null;
  setEscolha: (valor: string | null) => void;
  menuAberto: boolean;
  setMenuAberto: (aberto: boolean) => void;
  acima: boolean;
  enviando: boolean;
  onPapel: (ativo: boolean, participanteId?: string) => Promise<void>;
  onFeito: (feita: boolean) => Promise<void>;
  onSalvar: (titulo: string) => Promise<boolean>;
  onRemover: () => Promise<void>;
}) {
  const euFaco = tarefa.responsaveis.some((pessoa) => pessoa.id === eu.id);
  const [removendo, setRemovendo] = useState(false);
  const [editando, setEditando] = useState(false);
  const [titulo, setTitulo] = useState(tarefa.titulo);
  const escolhaId = `tarefa-${tarefa.id}`;

  useEffect(() => {
    if (!editando) setTitulo(tarefa.titulo);
  }, [editando, tarefa.titulo]);

  if (editando) {
    return (
      <article className="item">
        <form
          className="item-edicao"
          onSubmit={async (evento) => {
            evento.preventDefault();
            const ok = await onSalvar(titulo);
            if (ok) setEditando(false);
          }}
        >
          <div className="campo">
            <label htmlFor={`editar-tarefa-${tarefa.id}`}>O que fazer</label>
            <input
              id={`editar-tarefa-${tarefa.id}`}
              type="text"
              value={titulo}
              onChange={(evento) => setTitulo(evento.target.value)}
              required
              maxLength={80}
            />
          </div>
          <div className="acoes">
            <button className="botao botao-secundario" type="submit" disabled={enviando}>
              {enviando ? "Salvando…" : "Salvar tarefa"}
            </button>
            <button
              className="botao botao-secundario"
              type="button"
              onClick={() => {
                setEditando(false);
                setTitulo(tarefa.titulo);
              }}
            >
              Cancelar
            </button>
          </div>
        </form>
      </article>
    );
  }

  return (
    <article className={`item${tarefa.feita ? " item-feito" : ""}${menuAberto ? " menu-aberto" : ""}`}>
      <div className="item-cabeca">
        <h3>{tarefa.titulo}</h3>
        {organizador ? (
          <MenuMais
            aberto={menuAberto}
            acima={acima}
            rotulo={`Opções de ${tarefa.titulo}`}
            onToggle={() => setMenuAberto(!menuAberto)}
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuAberto(false);
                setEscolha(null);
                setRemovendo(false);
                setTitulo(tarefa.titulo);
                setEditando(true);
              }}
            >
              Editar tarefa
            </button>
            {tarefa.feita ? null : (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuAberto(false);
                  setRemovendo(false);
                  setEscolha(escolha === escolhaId ? null : escolhaId);
                }}
              >
                Colocar alguém
              </button>
            )}
            <button
              className="perigo"
              type="button"
              role="menuitem"
              disabled={enviando}
              onClick={() => {
                setMenuAberto(false);
                setEscolha(null);
                setRemovendo(true);
              }}
            >
              Remover tarefa
            </button>
          </MenuMais>
        ) : null}
      </div>
      {tarefa.feita || tarefa.responsaveis.length === 0 ? (
        <div className="papel-cabeca tarefa-cabeca">
          {tarefa.feita ? <p className="item-estado">Feita</p> : <p className="pendente">Falta alguém fazer</p>}
        </div>
      ) : null}
      {tarefa.responsaveis.length > 0 ? (
        <ul className="nomes">
          {tarefa.responsaveis.map((pessoa) => (
            <li key={pessoa.id} className={pessoa.id === eu.id ? "eu" : undefined}>
              <span className="pessoa-identidade">
                <AvatarClay id={pessoa.id} nome={pessoa.nome} tamanho="sm" />
                {pessoa.id === eu.id ? `Você · ${pessoa.nome}` : pessoa.nome}
              </span>
              {organizador && !tarefa.feita ? (
                <button
                  className="botao-mini"
                  type="button"
                  disabled={enviando}
                  aria-label={`Tirar ${pessoa.nome} da tarefa ${tarefa.titulo}`}
                  onClick={() => void onPapel(false, pessoa.id)}
                >
                  Tirar
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
      {!encerrado && (!tarefa.feita || organizador || euFaco) ? (
        <div className="linha-acoes papel-acoes">
          {tarefa.feita ? null : (
            <button
              className={`botao-mini${euFaco ? " botao-mini-quiet" : " botao-assumir"}`}
              type="button"
              disabled={enviando}
              aria-label={`${euFaco ? "Não vou fazer" : "Eu faço"} ${tarefa.titulo}`}
              onClick={() => void onPapel(!euFaco)}
            >
              {euFaco ? "Não vou fazer" : "Eu faço"}
            </button>
          )}
          {organizador || (euFaco && tarefa.responsaveis.length > 0) ? (
            <button
              className={`botao-mini ${tarefa.feita ? "botao-mini-apoio" : "botao-mini-feito"}`}
              type="button"
              disabled={enviando}
              onClick={() => void onFeito(!tarefa.feita)}
            >
              {tarefa.feita ? "Reabrir" : "Marcar feita"}
            </button>
          ) : null}
        </div>
      ) : null}
      {escolha === escolhaId && !tarefa.feita ? (
        <div className="item-escolha">
          <p className="ajuda">Toque no nome de quem vai fazer.</p>
          <EscolhaPessoas
            participantes={participantes}
            ocupados={tarefa.responsaveis}
            enviando={enviando}
            onEscolher={(participanteId) => onPapel(true, participanteId)}
          />
          <button className="botao-mini" type="button" onClick={() => setEscolha(null)}>
            Fechar
          </button>
        </div>
      ) : null}
      {removendo ? (
        <div className="item-confirma">
          <p className="ajuda">Essa tarefa sai da lista.</p>
          <div className="linha-acoes">
            <button className="botao-mini perigo" type="button" disabled={enviando} onClick={() => void onRemover()}>
              {enviando ? "Removendo…" : "Remover tarefa"}
            </button>
            <button className="botao-mini" type="button" onClick={() => setRemovendo(false)}>
              Manter tarefa
            </button>
          </div>
        </div>
      ) : null}
    </article>
  );
}

function MenuMais({
  aberto,
  acima,
  rotulo,
  onToggle,
  children,
}: {
  aberto: boolean;
  acima: boolean;
  rotulo: string;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div className="menu-opcoes">
      <button
        className={`botao-mini botao-opcoes-rotulo${aberto ? " aberta" : ""}`}
        type="button"
        aria-expanded={aberto}
        aria-haspopup="menu"
        aria-label={rotulo}
        onClick={onToggle}
      >
        <IconeClay nome="mais" tamanho="sm" />
        <span className="botao-opcoes-texto">Opções</span>
      </button>
      {aberto ? (
        <div className={`menu-dropdown${acima ? " acima" : ""}`} role="menu">
          {children}
        </div>
      ) : null}
    </div>
  );
}

function TelaInicio({
  dados,
  faltando,
  onIr,
  mostrarFaltando,
}: {
  dados: EventoAberto;
  faltando: { compras: ItemPublico[]; tarefas: TarefaPublica[] };
  onIr: (tela: TelaEvento) => void;
  mostrarFaltando: boolean;
}) {
  const minhasCompras = dados.itens.filter((item) => item.compradores.some((pessoa) => pessoa.id === dados.eu.id));
  const minhasTarefas = dados.tarefas.filter((tarefa) =>
    tarefa.responsaveis.some((pessoa) => pessoa.id === dados.eu.id),
  );
  const pessoas =
    dados.churrasco.pessoasLista === dados.participantes.length
      ? `${dados.participantes.length} ${dados.participantes.length === 1 ? "presença" : "presenças"}`
      : `${dados.participantes.length} presenças · ${dados.churrasco.pessoasLista} pessoas`;

  return (
    <div className="inicio-evento">
      {mostrarFaltando ? (
      <BlocoFaltando
        faltando={faltando}
        faltaPagar={
          dados.pagamento.custoPorPessoa == null
            ? 0
            : dados.participantes.filter((pessoa) => !pessoa.pago && !pessoa.isento).length
        }
        pagamentoDefinido={dados.pagamento.custoPorPessoa != null}
        onIr={onIr}
      />
      ) : null}
      <section className="cartao bloco cartao-inicio">
        <h2 className="titulo-secao">
          <TituloComIcone icone="inicio">Abrir</TituloComIcone>
        </h2>
        <div className="grade-telas">
          <button type="button" onClick={() => onIr("pessoas")}>
            <IconeClay nome="pessoas" tamanho="lg" />
            Pessoas
            <span>
              {dados.pagamento.custoPorPessoa == null
                ? pessoas
                : dados.participantes.every((pessoa) => pessoa.pago || pessoa.isento)
                  ? `${pessoas} · caixa em dia`
                  : `${pessoas} · ${dados.participantes.filter((pessoa) => !pessoa.pago && !pessoa.isento).length} falta pagar`}
            </span>
          </button>
          <button type="button" onClick={() => onIr("churrasco")}>
            <IconeClay nome="churrasco" tamanho="lg" />
            Churrasco
            <span>
              {dados.churrasco.pessoas === 0
                ? "Aguardando a lista"
                : formatarDinheiro(dados.churrasco.totalGeral)}
            </span>
          </button>
          <button type="button" onClick={() => onIr("compras")}>
            <IconeClay nome="compras" tamanho="lg" />
            Compras
            <span>
              {dados.itens.length === 0
                ? "Nenhum item ainda"
                : faltando.compras.length === 0
                  ? "Tudo com comprador"
                  : `${faltando.compras.length} sem comprador`}
            </span>
          </button>
          <button type="button" onClick={() => onIr("tarefas")}>
            <IconeClay nome="tarefas" tamanho="lg" />
            Tarefas
            <span>
              {dados.tarefas.length === 0
                ? "Nenhuma ainda"
                : faltando.tarefas.length === 0
                  ? "Todas cobertas"
                  : `${faltando.tarefas.length} sem ninguém`}
            </span>
          </button>
          <button type="button" onClick={() => onIr("brincadeiras")}>
            <IconeClay nome="brincadeiras" tamanho="lg" />
            Brincadeiras
            <span>
              {dados.brincadeiras.length === 0
                ? "Nenhuma ainda"
                : `${dados.brincadeiras.length} ${dados.brincadeiras.length === 1 ? "link" : "links"}`}
            </span>
          </button>
          <button type="button" onClick={() => onIr("compartilhar")}>
            <IconeClay nome="compartilhar" tamanho="lg" />
            Compartilhar
            <span>Link e resumo</span>
          </button>
        </div>
      </section>
      <section className="cartao bloco cartao-inicio">
        <h2 className="titulo-secao">
          <TituloComIcone icone="eu">O que é seu</TituloComIcone>
        </h2>
        {minhasCompras.length === 0 && minhasTarefas.length === 0 ? (
          <p className="vazio">Você ainda não assumiu compra ou tarefa.</p>
        ) : (
          <ul className="lista">
            {minhasCompras.map((item) => (
              <li key={`compra-${item.id}`}>
                <button className="link-evento" type="button" onClick={() => onIr("compras")}>
                  <IconeClay nome="compras" tamanho="sm" />
                  Comprar {item.nome}
                </button>
              </li>
            ))}
            {minhasTarefas.map((tarefa) => (
              <li key={`tarefa-${tarefa.id}`}>
                <button className="link-evento" type="button" onClick={() => onIr("tarefas")}>
                  <IconeClay nome="tarefas" tamanho="sm" />
                  Tarefa · {tarefa.titulo}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function TelaMais({
  organizador,
  onIr,
}: {
  organizador: boolean;
  onIr: (tela: TelaEvento) => void;
}) {
  return (
    <section className="cartao bloco">
      <h2 className="titulo-secao">
        <TituloComIcone icone="mais">Mais</TituloComIcone>
      </h2>
      <div className="lista-mais">
        <button type="button" onClick={() => onIr("churrasco")}>
          <IconeClay nome="churrasco" />
          Churrasco
        </button>
        <button type="button" onClick={() => onIr("brincadeiras")}>
          <IconeClay nome="brincadeiras" />
          Brincadeiras
        </button>
        <button type="button" onClick={() => onIr("compartilhar")}>
          <IconeClay nome="compartilhar" />
          Compartilhar
        </button>
        {organizador ? (
          <button type="button" onClick={() => onIr("ajustes")}>
            <IconeClay nome="ajustes" />
            Ajustes do evento
          </button>
        ) : null}
        <button type="button" onClick={() => onIr("eu")}>
          <IconeClay nome="eu" />
          Minha participação
        </button>
      </div>
    </section>
  );
}

function BlocoPagamento({
  dados,
  somenteLeitura,
  custoTexto,
  chavePixTexto,
  enviando,
  onCustoTexto,
  onChavePixTexto,
  onSalvarCusto,
  onSalvarPix,
  onCopiarPix,
}: {
  dados: EventoAberto;
  somenteLeitura: boolean;
  custoTexto: string;
  chavePixTexto: string;
  enviando: boolean;
  onCustoTexto: (valor: string) => void;
  onChavePixTexto: (valor: string) => void;
  onSalvarCusto: () => Promise<boolean>;
  onSalvarPix: () => Promise<boolean>;
  onCopiarPix: () => Promise<void>;
}) {
  const custo = dados.pagamento.custoPorPessoa;
  const chavePix = dados.pagamento.chavePix;
  const [editando, setEditando] = useState(false);
  const [editandoPix, setEditandoPix] = useState(false);
  const podeEditar = dados.organizador && !somenteLeitura;
  const mostrarFormulario = podeEditar && (custo == null || editando);
  const pagantes = dados.participantes.filter((pessoa) => !pessoa.isento);
  const pagos = pagantes.filter((pessoa) => pessoa.pago).length;
  const pessoas = pagantes.length;
  const total = custo == null ? 0 : custo * pessoas;
  const recebido = custo == null ? 0 : custo * pagos;
  const falta = total - recebido;

  function valorAtual() {
    return custo == null ? "" : mascaraDinheiro(custo);
  }

  return (
    <div className="pagamento-resumo">
      {custo == null && !podeEditar ? (
        <p className="pagamento-valor">O organizador ainda não definiu o valor por pessoa.</p>
      ) : null}
      {custo != null && !editando ? (
        <div className="caixa-evento">
          <div className="caixa-topo">
            <p className="caixa-linha">{formatarDinheiro(custo)} por pessoa</p>
            {podeEditar ? (
              <button
                className="botao-mini"
                type="button"
                onClick={() => {
                  onCustoTexto(valorAtual());
                  setEditando(true);
                }}
              >
                Alterar valor
              </button>
            ) : null}
          </div>
          <div className="caixa-grade">
            <div className="caixa-bloco caixa-total-bloco">
              <p className="caixa-rotulo">Caixa</p>
              <p className="caixa-total">{formatarDinheiro(total)}</p>
            </div>
            <div className="caixa-bloco caixa-entrou">
              <p className="caixa-rotulo">Já entrou</p>
              <p className="caixa-valor">{formatarDinheiro(recebido)}</p>
            </div>
            <div className={falta > 0 ? "caixa-bloco caixa-falta" : "caixa-bloco caixa-entrou"}>
              <p className="caixa-rotulo">Falta</p>
              <p className="caixa-valor">{formatarDinheiro(falta)}</p>
            </div>
          </div>
        </div>
      ) : null}
      {!editandoPix && (chavePix || podeEditar) ? (
        <div className="pix-chave">
          <div>
            <p className="pagamento-valor">Pix para pagar</p>
            <p className="pix-valor">{chavePix ?? "Nenhuma chave cadastrada."}</p>
          </div>
          <div className="pix-acoes">
            {chavePix ? (
              <button className="botao-mini" type="button" onClick={() => void onCopiarPix()}>
                Copiar chave
              </button>
            ) : null}
            {podeEditar ? (
              <button
                className="botao-mini"
                type="button"
                onClick={() => {
                  onChavePixTexto(chavePix ?? "");
                  setEditandoPix(true);
                }}
              >
                {chavePix ? "Alterar Pix" : "Cadastrar Pix"}
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
      {mostrarFormulario ? (
        <form
          className="mini-form pessoas-form"
          onSubmit={async (evento) => {
            evento.preventDefault();
            const ok = await onSalvarCusto();
            if (ok) setEditando(false);
          }}
        >
          <div className="campo">
            <label htmlFor="custo-pessoa">Valor por pessoa</label>
            <input
              id="custo-pessoa"
              type="text"
              inputMode="decimal"
              placeholder="0,00"
              value={custoTexto}
              onChange={(evento) => onCustoTexto(mascaraDinheiro(evento.target.value))}
            />
          </div>
          <div className="acoes">
            <button className="botao botao-secundario" type="submit" disabled={enviando}>
              Salvar valor
            </button>
            {custo != null ? (
              <button
                className="botao botao-secundario"
                type="button"
                onClick={() => {
                  onCustoTexto(valorAtual());
                  setEditando(false);
                }}
              >
                Cancelar
              </button>
            ) : null}
          </div>
        </form>
      ) : null}
      {podeEditar && editandoPix ? (
        <form
          className="mini-form pessoas-form"
          onSubmit={async (evento) => {
            evento.preventDefault();
            const ok = await onSalvarPix();
            if (ok) setEditandoPix(false);
          }}
        >
          <div className="campo">
            <label htmlFor="chave-pix">Chave Pix</label>
            <input
              id="chave-pix"
              type="text"
              value={chavePixTexto}
              onChange={(evento) => onChavePixTexto(evento.target.value)}
              maxLength={140}
              placeholder="CPF, e-mail, telefone ou chave aleatória"
            />
          </div>
          <div className="acoes">
            <button className="botao botao-secundario" type="submit" disabled={enviando}>
              Salvar chave
            </button>
            <button
              className="botao botao-secundario"
              type="button"
              onClick={() => {
                onChavePixTexto(chavePix ?? "");
                setEditandoPix(false);
              }}
            >
              Cancelar
            </button>
          </div>
        </form>
      ) : null}
    </div>
  );
}

function BlocoFaltando({
  faltando,
  faltaPagar,
  pagamentoDefinido,
  onIr,
}: {
  faltando: { compras: ItemPublico[]; tarefas: TarefaPublica[] };
  faltaPagar: number;
  pagamentoDefinido: boolean;
  onIr: (tela: TelaEvento) => void;
}) {
  const vazio =
    faltando.compras.length === 0 &&
    faltando.tarefas.length === 0 &&
    faltaPagar === 0;
  if (vazio) {
    return (
      <p className="ok faixa-inicio" id="faltando">
        {pagamentoDefinido ? "Compras, tarefas e pagamentos cobertos." : "Compras e tarefas cobertas."}
      </p>
    );
  }

  return (
    <section className="cartao bloco cartao-inicio" id="faltando">
      <h2 className="titulo-secao">
        <TituloComIcone icone="tarefas">O que ainda falta</TituloComIcone>
      </h2>
      <div className="faltando">
        {faltaPagar > 0 ? (
          <LinhaFaltando
            icone="pagamento"
            tipo="Pagamento"
            falta={faltaPagar === 1 ? "1 pessoa ainda não pagou" : `${faltaPagar} pessoas ainda não pagaram`}
            caminho="Abrir a lista de pessoas"
            onAbrir={() => onIr("pessoas")}
          />
        ) : null}
        {faltando.compras.length > 0 ? (
          <LinhaFaltando
            icone="compras"
            tipo="Compras"
            falta={
              faltando.compras.length === 1
                ? "1 item sem comprador"
                : `${faltando.compras.length} itens sem comprador`
            }
            nomes={nomesDosItens(faltando.compras)}
            caminho="Abrir compras"
            onAbrir={() => onIr("compras")}
          />
        ) : null}
        {faltando.tarefas.length > 0 ? (
          <LinhaFaltando
            icone="tarefas"
            tipo="Tarefas"
            falta={
              faltando.tarefas.length === 1 ? "1 tarefa sem ninguém" : `${faltando.tarefas.length} tarefas sem ninguém`
            }
            nomes={faltando.tarefas.map((tarefa) => tarefa.titulo)}
            caminho="Abrir tarefas"
            onAbrir={() => onIr("tarefas")}
          />
        ) : null}
      </div>
    </section>
  );
}

function nomesDosItens(itens: ItemPublico[]): string[] {
  return itens.map((item) => (item.quantidade ? `${item.nome} · ${item.quantidade}` : item.nome));
}

function textoDosNomes(nomes: string[]): string {
  const visiveis = nomes.slice(0, 3);
  const resto = nomes.length - visiveis.length;
  const lista = visiveis.join(", ");
  return resto > 0 ? `${lista} e mais ${resto}` : lista;
}

function LinhaFaltando({
  icone,
  tipo,
  falta,
  nomes = [],
  caminho,
  onAbrir,
}: {
  icone: NomeIconeClay;
  tipo: string;
  falta: string;
  nomes?: string[];
  caminho: string;
  onAbrir: () => void;
}) {
  return (
    <button className="linha-faltando" type="button" onClick={onAbrir}>
      <IconeClay nome={icone} tamanho="sm" />
      <span className="linha-faltando-texto">
        <span className="linha-faltando-tipo">{tipo}</span>
        <span className="linha-faltando-falta">{falta}</span>
        {nomes.length > 0 ? <span className="linha-faltando-nomes">{textoDosNomes(nomes)}</span> : null}
        <span className="linha-faltando-caminho">{caminho}</span>
      </span>
    </button>
  );
}
