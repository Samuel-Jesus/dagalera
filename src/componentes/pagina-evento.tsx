"use client";

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  DestinoNotificacao,
  EventoAberto,
  EventoFechado,
  EventoResumo,
  ItemPublico,
  TarefaPublica,
} from "@/lib/tipos";
import type { EventoPagina } from "@/lib/leitura-pagina";
import { BarraApp } from "@/componentes/evento/barra-app";
import { EventoAusente } from "@/componentes/evento/evento-ausente";
import { PainelNotificacoes } from "@/componentes/evento/painel-notificacoes";
import { PainelRegras } from "@/componentes/evento/painel-regras";
import { TelaAjustes } from "@/componentes/evento/tela-ajustes";
import { TelaCompartilhar } from "@/componentes/evento/tela-compartilhar";
import { TelaCompras } from "@/componentes/evento/tela-compras";
import { TelaEntrada } from "@/componentes/evento/tela-entrada";
import { TelaEu } from "@/componentes/evento/tela-eu";
import { TelaInicio } from "@/componentes/evento/tela-inicio";
import { TelaMais } from "@/componentes/evento/tela-mais";
import { TelaMensagens } from "@/componentes/evento/tela-mensagens";
import { TelaNick } from "@/componentes/evento/tela-nick";
import { TelaPessoas } from "@/componentes/evento/tela-pessoas";
import { TelaTarefas } from "@/componentes/evento/tela-tarefas";
import { telaDoHash, telaPermitida, type AcaoGestao, type TelaEvento } from "@/componentes/evento/telas";
import { TopoEvento } from "@/componentes/evento/topo-evento";
import { BlocoBrincadeiras } from "@/componentes/bloco-brincadeiras";
import { CAMPOS_PRESENCA_VAZIOS, type CamposPresencaValor } from "@/componentes/campos-presenca";
import { CAMPOS_QUANDO_VAZIOS, type CamposQuandoValor } from "@/componentes/campos-quando";
import { IconeClay } from "@/componentes/icone-clay";
import { useIdioma } from "@/componentes/provedor-idioma";
import { type PrecosChurrasco } from "@/lib/churrasco";
import { mascaraDinheiro } from "@/lib/dinheiro";
import { formatarChavePix } from "@/lib/pix";
import { desligarPush, sincronizarPush } from "@/lib/push-cliente";
import { montarResumoGrupo } from "@/lib/resumo-evento";
import { eventoAceitaMudanca, type StatusEvento } from "@/lib/status-evento";
import { textoEventoFechadoIdioma } from "@/lib/textos";
import { traduzirErro } from "@/lib/traduzir-erro";

type Estado =
  | { fase: "carregando" }
  | { fase: "ausente" }
  | { fase: "entrada"; evento: EventoResumo; nome: string | null }
  | { fase: "evento"; dados: EventoAberto };

async function pedirEvento(id: string): Promise<EventoAberto | EventoFechado | null> {
  const resposta = await fetch(`/api/eventos/${id}`, { cache: "no-store" });
  if (resposta.status === 404) return null;
  return (await resposta.json()) as EventoAberto | EventoFechado;
}

function estadoDoEvento(inicial: EventoPagina | undefined): Estado {
  if (inicial === undefined) return { fase: "carregando" };
  if (inicial === null) return { fase: "ausente" };
  if (!inicial.autenticado) {
    return { fase: "entrada", evento: inicial.evento, nome: inicial.nome ?? null };
  }
  return { fase: "evento", dados: inicial };
}

function presencaDoEvento(dados: EventoAberto | null): CamposPresencaValor {
  if (!dados) return CAMPOS_PRESENCA_VAZIOS;
  return {
    crianca: dados.eu.perfil === "crianca",
    naoComeCarne: !dados.eu.comeCarne,
    acompanhantesAdultos: String(dados.eu.acompanhantesAdultos),
    acompanhantesCriancas: String(dados.eu.acompanhantesCriancas),
    acompanhantesSemCarne: String(dados.eu.acompanhantesSemCarne),
  };
}

function quandoDoEvento(dados: EventoAberto | null): CamposQuandoValor {
  if (!dados) return CAMPOS_QUANDO_VAZIOS;
  return {
    data: dados.evento.data ?? "",
    hora: dados.evento.hora ?? "",
    local: dados.evento.local ?? "",
  };
}

export function PaginaEvento({
  eventoId,
  inicial,
}: {
  eventoId: string;
  inicial: EventoPagina | undefined;
}) {
  const { idioma, textos } = useIdioma();
  const dadosIniciais = inicial?.autenticado ? inicial : null;
  const [estado, setEstado] = useState<Estado>(() => estadoDoEvento(inicial));
  const [telefone, setTelefone] = useState("");
  const [nome, setNome] = useState("");
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [enviando, setEnviando] = useState(false);
  const pedidosEmCurso = useRef(0);
  const filaEnvio = useRef(Promise.resolve());
  const [editandoNome, setEditandoNome] = useState(false);
  const [nomeCorrigido, setNomeCorrigido] = useState(dadosIniciais?.eu.nome ?? "");
  const [nomeItem, setNomeItem] = useState("");
  const [quantidadeItem, setQuantidadeItem] = useState("");
  const [precoItem, setPrecoItem] = useState("");
  const [observacaoItem, setObservacaoItem] = useState("");
  const [tituloTarefa, setTituloTarefa] = useState("");
  const [escolha, setEscolha] = useState<string | null>(null);
  const [menuAberto, setMenuAberto] = useState<string | null>(null);
  const [linkEvento, setLinkEvento] = useState("");
  const [presencaEu, setPresencaEu] = useState<CamposPresencaValor>(() => presencaDoEvento(dadosIniciais));
  const [quandoEvento, setQuandoEvento] = useState<CamposQuandoValor>(() => quandoDoEvento(dadosIniciais));
  const [nomeEvento, setNomeEvento] = useState(dadosIniciais?.evento.nome ?? "");
  const [avisoTexto, setAvisoTexto] = useState(dadosIniciais?.aviso ?? "");
  const [avisoAberto, setAvisoAberto] = useState(false);
  const [notificacoesAberto, setNotificacoesAberto] = useState(false);
  const [notificacoesNovas, setNotificacoesNovas] = useState<string[]>([]);
  const [editandoAviso, setEditandoAviso] = useState(false);
  const [saindoLista, setSaindoLista] = useState(false);
  const [tirandoId, setTirandoId] = useState<string | null>(null);
  const [opcoesPessoaId, setOpcoesPessoaId] = useState<string | null>(null);
  const [custoTexto, setCustoTexto] = useState(
    dadosIniciais?.pagamento.custoPorPessoa == null ? "" : mascaraDinheiro(dadosIniciais.pagamento.custoPorPessoa),
  );
  const [chavePixTexto, setChavePixTexto] = useState(
    dadosIniciais?.pagamento.chavePix ? formatarChavePix(dadosIniciais.pagamento.chavePix) : "",
  );
  const [telefonePessoa, setTelefonePessoa] = useState("");
  const [nomePessoa, setNomePessoa] = useState("");
  const [isentoPessoa, setIsentoPessoa] = useState(false);
  const [organizaPessoa, setOrganizaPessoa] = useState(false);
  const [adicionandoPessoa, setAdicionandoPessoa] = useState(false);
  const [acaoGestao, setAcaoGestao] = useState<AcaoGestao>(null);
  const [tela, setTela] = useState<TelaEvento>("inicio");
  const [maisAberto, setMaisAberto] = useState(false);
  const [euAberto, setEuAberto] = useState(false);
  const [modoEntrada, setModoEntrada] = useState<"entrar" | "cadastrar">("entrar");
  const noEvento = useRef(Boolean(dadosIniciais));
  const precisaBuscar = inicial === undefined;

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
    setChavePixTexto(dados.pagamento.chavePix ? formatarChavePix(dados.pagamento.chavePix) : "");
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
      setErro(textos.falhaCarregarEvento);
      setEstado({
        fase: "entrada",
        evento: {
          id: eventoId,
          nome: textos.eventoFallback,
          data: null,
          hora: null,
          local: null,
          status: "planejando",
          naoLidas: 0,
          faltaPagar: null,
          areaPessoas: true,
        },
        nome: null,
      });
    }
  }, [aplicar, eventoId, textos.eventoFallback, textos.falhaCarregarEvento]);

  useEffect(() => {
    if (precisaBuscar) void carregar();
    const aoVoltar = () => {
      if (document.visibilityState === "visible") void carregar();
    };
    document.addEventListener("visibilitychange", aoVoltar);
    setLinkEvento(window.location.href.split("#")[0]);
    const aoPush = (evento: MessageEvent) => {
      const dados = evento.data as { tipo?: string; url?: string } | null;
      if (dados?.tipo === "push-evento") void carregar();
      if (dados?.tipo === "abrir-aviso" && dados.url) window.location.assign(dados.url);
    };
    navigator.serviceWorker?.addEventListener("message", aoPush);
    return () => {
      document.removeEventListener("visibilitychange", aoVoltar);
      navigator.serviceWorker?.removeEventListener("message", aoPush);
    };
  }, [carregar, precisaBuscar]);

  const podeSincronizarPush = estado.fase === "evento" && estado.dados.eu.temTelefone;
  useEffect(() => {
    if (!podeSincronizarPush) return;
    void sincronizarPush(idioma);
  }, [podeSincronizarPush, idioma]);

  function comecarEnvio() {
    pedidosEmCurso.current += 1;
    setErro("");
    setEnviando(true);
  }

  function terminarEnvio() {
    pedidosEmCurso.current -= 1;
    if (pedidosEmCurso.current === 0) setEnviando(false);
  }

  function enfileirar<T>(trabalho: () => Promise<T>): Promise<T> {
    const proximo = filaEnvio.current.then(trabalho, trabalho);
    filaEnvio.current = proximo.then(
      () => undefined,
      () => undefined,
    );
    return proximo;
  }

  async function enviarFormulario(url: string, corpo: FormData) {
    comecarEnvio();
    try {
      return await enfileirar(async () => {
        const resposta = await fetch(url, {
          method: "POST",
          body: corpo,
        });
        const dados = (await resposta.json()) as EventoAberto & { erro?: string };
        if (!resposta.ok || !dados.autenticado) {
          setErro(dados.erro ?? textos.falhaConcluir);
          return null;
        }
        aplicar(dados);
        return dados;
      });
    } catch {
      setErro(textos.falhaConcluir);
      return null;
    } finally {
      terminarEnvio();
    }
  }

  async function enviar(url: string, metodo: string, corpo?: unknown) {
    comecarEnvio();
    try {
      return await enfileirar(async () => {
        const resposta = await fetch(url, {
          method: metodo,
          headers: corpo ? { "content-type": "application/json" } : undefined,
          body: corpo ? JSON.stringify(corpo) : undefined,
        });
        const dados = (await resposta.json()) as EventoAberto & { erro?: string; primeiraVez?: boolean };
        if (!resposta.ok || !dados.autenticado) {
          setErro(dados.erro ?? textos.falhaConcluir);
          return null;
        }
        aplicar(dados);
        return dados;
      });
    } catch {
      setErro(textos.falhaConcluir);
      return null;
    } finally {
      terminarEnvio();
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
        setAviso(dadosEntrada.primeiraVez === false ? textos.jaNaLista : textos.presencaConfirmada);
      }
    }
  }

  async function salvarNome(evento: FormEvent) {
    evento.preventDefault();
    const ok = Boolean(await enviar(`/api/eventos/${eventoId}/nome`, "PATCH", { nome: nomeCorrigido }));
    if (ok) {
      setEditandoNome(false);
      setAviso(dados?.eu.nomeConfirmado === false ? textos.nickConfirmado : textos.nomeAtualizado);
    }
  }

  async function sair() {
    await desligarPush().catch(() => undefined);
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
        setErro(dadosExclusao.erro ?? textos.falhaDeletar);
        return;
      }
      window.location.href = "/";
    } catch {
      setErro(textos.falhaDeletar);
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
        setErro(dadosSaida.erro ?? textos.falhaSairLista);
        return;
      }
      setSaindoLista(false);
      setAviso("");
      aplicar(dadosSaida);
    } catch {
      setErro(textos.falhaSairLista);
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
      idioma,
    });
  }, [dados, idioma, linkEvento]);
  const faltando = useMemo(() => {
    if (!dados) {
      return { compras: [] as ItemPublico[], tarefas: [] as TarefaPublica[] };
    }
    return {
      compras: dados.areas.compras ? dados.itens.filter((item) => item.compradores.length === 0) : [],
      tarefas: dados.areas.tarefas
        ? dados.tarefas.filter((tarefa) => !tarefa.feita && tarefa.responsaveis.length === 0)
        : [],
    };
  }, [dados]);
  useEffect(() => {
    const nome =
      estado.fase === "evento"
        ? estado.dados.evento.nome
        : estado.fase === "entrada"
          ? estado.evento.nome
          : textos.marca;
    document.title = nome;
    const id = window.setTimeout(() => {
      document.title = nome;
    }, 0);
    return () => window.clearTimeout(id);
  }, [estado, textos.marca]);

  useEffect(() => {
    const sincronizar = () => {
      const hashAntigo = window.location.hash === "#churrasco";
      const hashPix = window.location.hash === "#pix";
      if (hashAntigo) {
        window.history.replaceState(null, "", `${window.location.pathname}#compras`);
      }
      const proxima = telaDoHash(window.location.hash);
      if (proxima === "mais") {
        setMaisAberto(true);
        setEuAberto(false);
        setTela((atual) => (atual === "mais" || atual === "eu" ? "inicio" : atual));
      } else if (proxima === "eu") {
        setEuAberto(true);
        setMaisAberto(false);
        setTela((atual) => (atual === "eu" || atual === "mais" ? "inicio" : atual));
      } else {
        setTela(proxima);
        setMaisAberto(false);
        setEuAberto(false);
        setEditandoNome(false);
        setSaindoLista(false);
      }
      setEscolha(null);
      setMenuAberto(null);
      if (proxima !== "eu") window.scrollTo(0, 0);
      if (hashAntigo) {
        window.requestAnimationFrame(() => {
          document.getElementById("churrasco")?.scrollIntoView({ block: "start" });
        });
      }
      if (hashPix) {
        window.requestAnimationFrame(() => {
          document.getElementById("bloco-pix")?.scrollIntoView({ block: "start" });
        });
      }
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
    if (estado.fase !== "evento" || window.location.hash !== "#pix") return;
    if (!estado.dados.areas.pessoas && !euAberto) {
      setEuAberto(true);
      return;
    }
    const id = window.requestAnimationFrame(() => {
      document.getElementById("bloco-pix")?.scrollIntoView({ block: "start" });
    });
    return () => window.cancelAnimationFrame(id);
  }, [estado, tela, euAberto]);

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
    const destinoBruto = proxima === "churrasco" ? "compras" : proxima;
    const destino =
      estado.fase === "evento" && !telaPermitida(destinoBruto, estado.dados.areas) ? "inicio" : destinoBruto;
    const url = destino === "inicio" ? window.location.pathname : `${window.location.pathname}#${destino}`;
    window.history.pushState(null, "", url);
    setTela(destino === "mais" ? "inicio" : destino === "eu" ? tela : destino);
    setMaisAberto(destino === "mais");
    setEuAberto(destino === "eu");
    if (destino !== "eu") {
      setEditandoNome(false);
      setSaindoLista(false);
    }
    setEscolha(null);
    setMenuAberto(null);
    setNotificacoesAberto(false);
    setNotificacoesNovas([]);
    if (destino !== "eu") window.scrollTo(0, 0);
  }

  function fecharEu() {
    setEuAberto(false);
    setEditandoNome(false);
    setSaindoLista(false);
    if (window.location.hash === "#eu") {
      const url = tela === "inicio" ? window.location.pathname : `${window.location.pathname}#${tela}`;
      window.history.replaceState(null, "", url);
    }
  }

  function irParaPix() {
    const semPessoas = estado.fase === "evento" && !estado.dados.areas.pessoas;
    window.history.pushState(null, "", `${window.location.pathname}#pix`);
    setTela(semPessoas ? tela : "pessoas");
    setEuAberto(semPessoas);
    setMaisAberto(false);
    setEscolha(null);
    setMenuAberto(null);
    setNotificacoesAberto(false);
    setNotificacoesNovas([]);
    window.scrollTo(0, 0);
    window.requestAnimationFrame(() => {
      document.getElementById("bloco-pix")?.scrollIntoView({ block: "start" });
    });
  }

  function alternarMais() {
    setAvisoAberto(false);
    setEditandoAviso(false);
    setNotificacoesAberto(false);
    setNotificacoesNovas([]);
    if (euAberto) fecharEu();
    setMaisAberto((atual) => !atual);
  }

  async function abrirNotificacoes() {
    setMaisAberto(false);
    if (euAberto) fecharEu();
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
      setErro(textos.falhaNotificacoes);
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
      {dados && dados.eu.nomeConfirmado ? null : (
        <p className="marca marca-discreta">
          <IconeClay nome="festa" tamanho="sm" />
          {textos.marca}
        </p>
      )}

      {estado.fase === "carregando" ? (
        <p className="carregando" role="status">
          {textos.carregando}
        </p>
      ) : null}

      {estado.fase === "ausente" ? (
        <div className="entra-tela">
          <EventoAusente />
        </div>
      ) : null}

      {estado.fase === "entrada" ? (
        <div className="entra-tela">
          <TelaEntrada
            evento={estado.evento}
            nomeSalvo={estado.nome}
            modoEntrada={modoEntrada}
            telefone={telefone}
            nome={nome}
            erro={erro}
            enviando={enviando}
            onTelefone={setTelefone}
            onNome={setNome}
            onModo={(modo) => {
              setErro("");
              setModoEntrada(modo);
            }}
            onSubmit={entrar}
            onSair={() => void sair()}
          />
        </div>
      ) : null}

      {dados && !dados.eu.nomeConfirmado ? (
        <div className="entra-tela">
          {aviso ? (
            <p className="ok" role="status">
              {aviso}
            </p>
          ) : null}
          <TelaNick
            dados={dados}
            eventoId={eventoId}
            erro={erro}
            nomeCorrigido={nomeCorrigido}
            enviando={enviando}
            onNomeCorrigido={setNomeCorrigido}
            onSalvarNome={salvarNome}
            onSair={() => void sair()}
            enviar={enviar}
            setAviso={setAviso}
          />
        </div>
      ) : null}

      {dados && dados.eu.nomeConfirmado ? (
        <>
          <TopoEvento
            dados={dados}
            tela={tela}
            avisoAberto={avisoAberto}
            notificacoesAberto={notificacoesAberto}
            euAberto={euAberto}
            onAlternarRegras={() => {
              setMaisAberto(false);
              if (euAberto) fecharEu();
              setNotificacoesAberto(false);
              setNotificacoesNovas([]);
              setAvisoAberto((atual) => !atual);
              setEditandoAviso(false);
              setAvisoTexto(dados.aviso);
            }}
            onAbrirNotificacoes={() => void abrirNotificacoes()}
            onAbrirEu={() => {
              setAvisoAberto(false);
              setEditandoAviso(false);
              setNotificacoesAberto(false);
              setMaisAberto(false);
              if (euAberto) fecharEu();
              else irPara("eu");
            }}
            onVoltar={voltar}
            gaveta={
              <>
                <PainelNotificacoes
                  aberto={notificacoesAberto}
                  notificacoes={dados.notificacoes ?? []}
                  notificacoesNovas={notificacoesNovas}
                  onFechar={() => {
                    setNotificacoesAberto(false);
                    setNotificacoesNovas([]);
                  }}
                  onAbrir={abrirNotificacao}
                />
                <PainelRegras
                  aberto={avisoAberto}
                  aviso={dados.aviso}
                  podeOrganizar={podeOrganizar}
                  editandoAviso={editandoAviso}
                  avisoTexto={avisoTexto}
                  enviando={enviando}
                  onFechar={() => {
                    setAvisoAberto(false);
                    setEditandoAviso(false);
                    setAvisoTexto(dados.aviso);
                  }}
                  onAvisoTexto={setAvisoTexto}
                  onEditandoAviso={setEditandoAviso}
                  onSalvar={async () => {
                    if (avisoTexto.length > 4000) {
                      setErro(textos.regrasLimite);
                      return;
                    }
                    const ok = Boolean(await enviar(`/api/eventos/${eventoId}`, "PATCH", { aviso: avisoTexto }));
                    if (ok) {
                      setEditandoAviso(false);
                      setAviso(textos.regrasSalvas);
                    }
                  }}
                />
              </>
            }
          />
          {erro ? (
            <p className="erro" role="alert">
              {traduzirErro(erro, idioma)}
            </p>
          ) : null}
          {aviso ? (
            <p className="ok" role="status">
              {aviso}
            </p>
          ) : null}
          {!eventoAberto ? (
            <p className={dados.evento.status === "cancelado" ? "erro aviso-status-evento" : "ok aviso-status-evento"} role="status">
              {textoEventoFechadoIdioma(dados.evento.status, idioma)} {textos.listasConsulta}
              {dados.organizador ? ` ${textos.reabrirOuDeletar}` : ""}
            </p>
          ) : null}

          <div className="entra-tela" key={tela}>
          {tela === "inicio" || !telaPermitida(tela, dados.areas) ? (
            <TelaInicio
              dados={dados}
              faltando={faltando}
              onIr={irPara}
              onIrPix={irParaPix}
              mostrarFaltando={eventoAberto}
            />
          ) : null}

          {tela === "pessoas" && dados.areas.pessoas ? (
            <TelaPessoas
              dados={dados}
              eventoId={eventoId}
              eventoAberto={eventoAberto}
              podeOrganizar={podeOrganizar}
              enviando={enviando}
              custoTexto={custoTexto}
              chavePixTexto={chavePixTexto}
              adicionandoPessoa={adicionandoPessoa}
              telefonePessoa={telefonePessoa}
              nomePessoa={nomePessoa}
              isentoPessoa={isentoPessoa}
              organizaPessoa={organizaPessoa}
              tirandoId={tirandoId}
              opcoesPessoaId={opcoesPessoaId}
              onCustoTexto={setCustoTexto}
              onChavePixTexto={setChavePixTexto}
              onAdicionandoPessoa={setAdicionandoPessoa}
              onTelefonePessoa={setTelefonePessoa}
              onNomePessoa={setNomePessoa}
              onIsentoPessoa={setIsentoPessoa}
              onOrganizaPessoa={setOrganizaPessoa}
              onTirandoId={setTirandoId}
              onOpcoesPessoaId={setOpcoesPessoaId}
              enviar={enviar}
              setErro={setErro}
              setAviso={setAviso}
            />
          ) : null}

          {tela === "compras" && dados.areas.compras ? (
            <TelaCompras
              dados={dados}
              eventoId={eventoId}
              eventoAberto={eventoAberto}
              podeOrganizar={podeOrganizar}
              enviando={enviando}
              nomeItem={nomeItem}
              quantidadeItem={quantidadeItem}
              precoItem={precoItem}
              observacaoItem={observacaoItem}
              escolha={escolha}
              menuAberto={menuAberto}
              onNomeItem={setNomeItem}
              onQuantidadeItem={setQuantidadeItem}
              onPrecoItem={setPrecoItem}
              onObservacaoItem={setObservacaoItem}
              onEscolha={setEscolha}
              onMenuAberto={setMenuAberto}
              enviar={enviar}
              enviarFormulario={enviarFormulario}
              setAviso={setAviso}
              onSalvarChurrasco={async (bebemCerveja, precos: PrecosChurrasco) => {
                const ok = Boolean(await enviar(`/api/eventos/${eventoId}/churrasco`, "PATCH", {
                  bebemCerveja,
                  precos,
                }));
                if (ok) setAviso(textos.calculoAtualizado);
                return ok;
              }}
              onLevarChurrascoParaLista={async () => {
                const ok = Boolean(await enviar(`/api/eventos/${eventoId}/churrasco/lista`, "POST"));
                if (ok) setAviso(textos.carnesNaLista);
                return ok;
              }}
            />
          ) : null}

          {tela === "tarefas" && dados.areas.tarefas ? (
            <TelaTarefas
              dados={dados}
              eventoId={eventoId}
              eventoAberto={eventoAberto}
              podeOrganizar={podeOrganizar}
              enviando={enviando}
              tituloTarefa={tituloTarefa}
              escolha={escolha}
              menuAberto={menuAberto}
              onTituloTarefa={setTituloTarefa}
              onEscolha={setEscolha}
              onMenuAberto={setMenuAberto}
              enviar={enviar}
              setAviso={setAviso}
            />
          ) : null}

          {tela === "brincadeiras" && dados.areas.brincadeiras ? (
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
                if (ok) setAviso(textos.brincadeiraAdicionada);
                return ok;
              }}
              onVotar={async (brincadeiraId, ativo) => {
                const ok = Boolean(
                  await enviar(
                    `/api/eventos/${eventoId}/brincadeiras/${brincadeiraId}/voto`,
                    ativo ? "POST" : "DELETE",
                  ),
                );
                if (ok) setAviso(ativo ? textos.votoRegistrado : textos.votoRetirado);
              }}
              onRemover={async (brincadeiraId) => {
                const ok = Boolean(await enviar(`/api/eventos/${eventoId}/brincadeiras/${brincadeiraId}`, "DELETE"));
                if (ok) setAviso(textos.brincadeiraRemovida);
              }}
            />
          ) : null}

          {tela === "compartilhar" ? (
            <TelaCompartilhar
              linkEvento={linkEvento}
              textoResumo={textoResumo}
              setAviso={setAviso}
              setErro={setErro}
            />
          ) : null}

          {tela === "mensagens" && dados.organizador ? (
            <TelaMensagens dados={dados} eventoId={eventoId} enviar={enviar} setAviso={setAviso} />
          ) : null}

          {tela === "mensagens" && !dados.organizador ? (
            <TelaInicio
              dados={dados}
              faltando={faltando}
              onIr={irPara}
              onIrPix={irParaPix}
              mostrarFaltando={eventoAberto}
            />
          ) : null}

          {tela === "ajustes" && dados.organizador ? (
            <TelaAjustes
              dados={dados}
              eventoId={eventoId}
              eventoAberto={eventoAberto}
              enviando={enviando}
              nomeEvento={nomeEvento}
              quandoEvento={quandoEvento}
              acaoGestao={acaoGestao}
              onNomeEvento={setNomeEvento}
              onQuandoEvento={setQuandoEvento}
              onAcaoGestao={setAcaoGestao}
              enviar={enviar}
              setAviso={setAviso}
              onMudarStatus={mudarStatus}
              onDeletar={deletarEvento}
            />
          ) : null}

          {tela === "ajustes" && !dados.organizador ? (
            <TelaInicio
              dados={dados}
              faltando={faltando}
              onIr={irPara}
              onIrPix={irParaPix}
              mostrarFaltando={eventoAberto}
            />
          ) : null}

          </div>

          <TelaEu
            aberto={euAberto}
            dados={dados}
            eventoId={eventoId}
            eventoAberto={eventoAberto}
            enviando={enviando}
            presencaEu={presencaEu}
            editandoNome={editandoNome}
            nomeCorrigido={nomeCorrigido}
            saindoLista={saindoLista}
            onPresencaEu={setPresencaEu}
            onEditandoNome={setEditandoNome}
            onNomeCorrigido={setNomeCorrigido}
            onSaindoLista={setSaindoLista}
            onFechar={fecharEu}
            enviar={enviar}
            setAviso={setAviso}
            setErro={setErro}
            onSalvarNome={salvarNome}
            onSairDaLista={sairDaLista}
            onSair={() => void sair()}
          />

          <TelaMais
            aberto={maisAberto}
            organizador={dados.organizador}
            brincadeiras={dados.areas.brincadeiras}
            eventoId={eventoId}
            onIr={irPara}
            onFechar={() => setMaisAberto(false)}
          />

          <BarraApp tela={tela} maisAberto={maisAberto} areas={dados.areas} onIr={irPara} onMais={alternarMais} />
        </>
      ) : null}
    </main>
  );
}
