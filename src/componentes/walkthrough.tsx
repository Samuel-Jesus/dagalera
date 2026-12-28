"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AvatarClay } from "@/componentes/avatar-clay";
import { EscolhaIdioma } from "@/componentes/escolha-idioma";
import { IconeClay, TextoComIcone, type NomeIconeClay } from "@/componentes/icone-clay";
import { useIdioma } from "@/componentes/provedor-idioma";
import { SeloStatusEvento } from "@/componentes/selo-status-evento";
import {
  destinoWalkthrough,
  indiceDoPasso,
  passosWalkthrough,
  type CenaWalkthrough,
} from "@/lib/walkthrough";
import { mesCurto, type Textos } from "@/lib/textos";

function pecaComo(indice: number) {
  return String(indice + 1);
}

function CenaBoasVindas({ textos }: { textos: Textos }) {
  const telas: { icone: NomeIconeClay; nome: string }[] = [
    { icone: "pessoas", nome: textos.pessoas },
    { icone: "compras", nome: textos.compras },
    { icone: "tarefas", nome: textos.tarefas },
    { icone: "brincadeiras", nome: textos.brincadeiras },
  ];
  return (
    <div className="walkthrough-icones">
      {telas.map((tela) => (
        <span key={tela.nome} className="walkthrough-icone-tela">
          <IconeClay nome={tela.icone} tamanho="md" />
          {tela.nome}
        </span>
      ))}
    </div>
  );
}

function CenaEntrar({ textos }: { textos: Textos }) {
  return (
    <>
      <p className="walkthrough-campo-falso">
        <span>{textos.telefone}</span>
        <span>(11) 98765-4321</span>
      </p>
      <p className="walkthrough-botao-exemplo">
        <TextoComIcone icone="entrar">{textos.entrar}</TextoComIcone>
      </p>
      <p className="walkthrough-apoio">{textos.ajudaTelefone}</p>
    </>
  );
}

function CenaEvento({ textos, idioma }: { textos: Textos; idioma: "pt" | "en" }) {
  return (
    <>
      <div className="walkthrough-evento">
        <span className="mostrador-data">
          <span className="mostrador-data-mes">{mesCurto(0, idioma)}</span>
          <span className="mostrador-data-dia">12</span>
          <span className="mostrador-data-ano">2027</span>
        </span>
        <span className="walkthrough-evento-texto">
          <span className="walkthrough-evento-topo">
            <span>{textos.nomeEventoPlaceholder}</span>
            <SeloStatusEvento status="planejando" />
          </span>
          <span className="walkthrough-apoio">{textos.horaAs("13:00")}</span>
          <span className="walkthrough-apoio">{textos.walkLocal}</span>
        </span>
      </div>
      <p className="walkthrough-botao-exemplo walkthrough-botao-exemplo-apoio">
        <TextoComIcone icone="copiar">{textos.copiarLink}</TextoComIcone>
      </p>
    </>
  );
}

function CenaPresenca({ textos }: { textos: Textos }) {
  return (
    <ul className="walkthrough-pessoas">
      <li>
        <span className="pessoa-identidade">
          <AvatarClay id="ana-walk" nome="Ana" tamanho="sm" />
          <span>Ana</span>
          <span className="coroa-organiza">
            <IconeClay nome="coroa" tamanho="sm" />
          </span>
        </span>
        <span className="selo-organiza">{textos.organiza}</span>
      </li>
      <li className="eu">
        <span className="pessoa-identidade">
          <AvatarClay id="voce-walk" nome={textos.voce} tamanho="sm" />
          <span>{textos.voceNome("Bia")}</span>
        </span>
        <span className="selo-falta">{textos.faltaPagar}</span>
      </li>
      <li className="pago">
        <span className="pessoa-identidade">
          <AvatarClay id="caio-walk" nome="Caio" tamanho="sm" />
          <span>Caio</span>
        </span>
        <span className="selo-pago">
          <IconeClay nome="feito" tamanho="sm" />
          {textos.pago}
        </span>
      </li>
    </ul>
  );
}

function CenaCompras({ textos }: { textos: Textos }) {
  return (
    <>
      <div className="walkthrough-item">
        <div className="walkthrough-item-topo">
          <strong>{textos.walkGelo}</strong>
          <span className="walkthrough-qtd">{textos.walkDoisSacos}</span>
          <span className="walkthrough-pendente">
            <IconeClay nome="aviso" tamanho="sm" />
            {textos.quemVai}
          </span>
        </div>
        <p className="walkthrough-botao-exemplo">
          <TextoComIcone icone="compras">{textos.euCompro}</TextoComIcone>
        </p>
      </div>
      <div className="walkthrough-item walkthrough-item-feito">
        <div className="walkthrough-item-topo">
          <strong>Picanha</strong>
          <span className="walkthrough-tag">{textos.tagChurrasco}</span>
        </div>
        <p className="walkthrough-quem">
          <AvatarClay id="ana-walk" nome="Ana" tamanho="sm" />
          Ana
        </p>
      </div>
      <p className="walkthrough-total">
        <span>{textos.walkTotalAprox}</span>
        <strong>R$ 486,00</strong>
      </p>
    </>
  );
}

function CenaTarefas({ textos }: { textos: Textos }) {
  return (
    <>
      <div className="walkthrough-item">
        <div className="walkthrough-item-topo">
          <strong>{textos.placeholderTarefa}</strong>
          <span className="walkthrough-pendente">
            <IconeClay nome="aviso" tamanho="sm" />
            {textos.faltaAlguem}
          </span>
        </div>
        <p className="walkthrough-botao-exemplo">
          <TextoComIcone icone="tarefas">{textos.euFaco}</TextoComIcone>
        </p>
      </div>
      <div className="walkthrough-item walkthrough-item-feito">
        <div className="walkthrough-item-topo">
          <strong>{textos.walkMontarMesa}</strong>
          <span className="walkthrough-feito">
            <IconeClay nome="feito" tamanho="sm" />
            {textos.feita}
          </span>
        </div>
      </div>
    </>
  );
}

function CenaPagamento({ textos }: { textos: Textos }) {
  return (
    <>
      <div className="caixa-unico">
        <div className="caixa-unico-topo">
          <p className="caixa-rotulo">{textos.noCaixa}</p>
          <p className="caixa-chip caixa-chip-entrada" aria-label={`${textos.arrecadado}: R$ 160`}>
            <IconeClay nome="entradaCaixa" tamanho="sm" />
            <span className="sr-only">{textos.arrecadado}</span>
            <span>R$ 160</span>
          </p>
        </div>
        <div className="caixa-unico-saldo">
          <p className="caixa-total">R$ 70</p>
          <p className="caixa-chip caixa-chip-gasto">
            <IconeClay nome="saidaCaixa" tamanho="sm" />
            <span>{textos.jaGastou}</span>
            <span>R$ 90</span>
          </p>
        </div>
        <div className="caixa-unico-pago">
          <p className="caixa-progresso">{textos.pagouDe(4, 6)}</p>
          <p className="caixa-chip caixa-chip-falta">
            <IconeClay nome="faltaCaixa" tamanho="sm" />
            <span>{textos.falta}</span>
            <span>R$ 80</span>
          </p>
        </div>
      </div>
      <div className="walkthrough-pix">
        <p className="pix-identidade">
          <IconeClay nome="pix" tamanho="sm" />
          <span className="pix-rotulo">{textos.pixParaPagar}</span>
        </p>
        <p className="pix-linha">
          <span className="pix-chave-texto">
            <span className="pix-tipo">{textos.tipoPixEmail}</span>
            <span className="pix-valor">festa@organiza</span>
          </span>
          <span className="pix-copiar">
            <IconeClay nome="copiar" tamanho="sm" />
            {textos.copiarChave}
          </span>
        </p>
      </div>
    </>
  );
}

function CenaCombinados({ textos }: { textos: Textos }) {
  return (
    <>
      <div className="walkthrough-item walkthrough-item-feito">
        <div className="walkthrough-item-topo">
          <strong>{textos.walkQueimada}</strong>
          <span className="walkthrough-mais-votada">{textos.maisVotada}</span>
        </div>
        <p className="walkthrough-origem">
          <IconeClay nome="youtube" tamanho="sm" />
          YouTube · 4 {textos.votos}
        </p>
        <p className="walkthrough-botao-exemplo">
          <TextoComIcone icone="voto">{textos.queroEssa}</TextoComIcone>
        </p>
      </div>
      <p className="walkthrough-aviso-sino">
        <IconeClay nome="notificacao" tamanho="sm" />
        {textos.walkNotificacao}
      </p>
    </>
  );
}

function CenaComecar({ textos }: { textos: Textos }) {
  return (
    <ul className="walkthrough-papeis">
      <li>
        <IconeClay nome="eu" tamanho="sm" />
        <span>
          <strong>{textos.walkConvidado}</strong>
          {textos.walkConvidadoTexto}
        </span>
      </li>
      <li>
        <IconeClay nome="ajustes" tamanho="sm" />
        <span>
          <strong>{textos.walkOrganizador}</strong>
          {textos.walkOrganizadorTexto}
        </span>
      </li>
    </ul>
  );
}

function Cena({ cena, textos, idioma }: { cena: CenaWalkthrough; textos: Textos; idioma: "pt" | "en" }) {
  return (
    <div className="walkthrough-cena" aria-hidden="true">
      <p className="walkthrough-exemplo">{textos.exemplo}</p>
      {cena === "boas-vindas" ? <CenaBoasVindas textos={textos} /> : null}
      {cena === "entrar" ? <CenaEntrar textos={textos} /> : null}
      {cena === "evento" ? <CenaEvento textos={textos} idioma={idioma} /> : null}
      {cena === "presenca" ? <CenaPresenca textos={textos} /> : null}
      {cena === "compras" ? <CenaCompras textos={textos} /> : null}
      {cena === "tarefas" ? <CenaTarefas textos={textos} /> : null}
      {cena === "pagamento" ? <CenaPagamento textos={textos} /> : null}
      {cena === "combinados" ? <CenaCombinados textos={textos} /> : null}
      {cena === "comecar" ? <CenaComecar textos={textos} /> : null}
    </div>
  );
}

export function Walkthrough({ passoInicial, voltar }: { passoInicial?: string; voltar?: string }) {
  const { idioma, textos } = useIdioma();
  const passos = passosWalkthrough(idioma);
  const [indice, setIndice] = useState(() => indiceDoPasso(passoInicial));
  const [autenticado, setAutenticado] = useState(false);
  const tituloRef = useRef<HTMLHeadingElement>(null);
  const toqueX = useRef<number | null>(null);
  const primeiroPasso = useRef(true);
  const passo = passos[indice];
  const ultimo = indice === passos.length - 1;
  const destinoFinal = destinoWalkthrough(voltar);
  const textoFinal = destinoFinal !== "/" ? textos.voltarEvento : autenticado ? textos.verSeusEventos : textos.entrar;
  const textoPular = destinoFinal !== "/" ? textos.pularVoltar : textos.pularEntrar;

  const irPara = useCallback(
    (proximo: number) => {
      const limite = Math.min(Math.max(proximo, 0), passos.length - 1);
      setIndice(limite);
      const id = passos[limite].id;
      const params = new URLSearchParams();
      if (limite > 0) params.set("passo", id);
      if (voltar) params.set("voltar", voltar);
      const query = params.toString();
      window.history.replaceState(null, "", query ? `/conhecer?${query}` : "/conhecer");
    },
    [passos, voltar],
  );

  useEffect(() => {
    let ativo = true;
    fetch("/api/eu", { cache: "no-store" })
      .then(async (resposta) => {
        const dados = (await resposta.json()) as { autenticado?: boolean };
        if (ativo) setAutenticado(Boolean(dados.autenticado));
      })
      .catch(() => {
        if (ativo) setAutenticado(false);
      });
    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    if (primeiroPasso.current) {
      primeiroPasso.current = false;
      return;
    }
    tituloRef.current?.focus();
  }, [indice]);

  useEffect(() => {
    function tecla(evento: KeyboardEvent) {
      if (evento.key === "ArrowRight") {
        evento.preventDefault();
        irPara(indice + 1);
      }
      if (evento.key === "ArrowLeft") {
        evento.preventDefault();
        irPara(indice - 1);
      }
      if (evento.key === "Home") {
        evento.preventDefault();
        irPara(0);
      }
      if (evento.key === "End") {
        evento.preventDefault();
        irPara(passos.length - 1);
      }
    }
    document.addEventListener("keydown", tecla);
    return () => document.removeEventListener("keydown", tecla);
  }, [indice, irPara, passos.length]);

  return (
    <main className="pagina pagina-walkthrough">
      <Link className="marca" href={destinoFinal}>
        <IconeClay nome="festa" tamanho="sm" />
        {textos.marca}
      </Link>

      <div className="walkthrough-progresso">
        <p className="walkthrough-passo">{textos.passoDe(indice + 1, passos.length)}</p>
        <div className="walkthrough-pontos" role="group" aria-label={textos.passosWalkthrough}>
          {passos.map((item, posicao) => (
            <button
              key={item.id}
              className={`walkthrough-ponto${posicao === indice ? " ativo" : ""}`}
              type="button"
              aria-current={posicao === indice ? "step" : undefined}
              aria-label={textos.irPasso(posicao + 1, item.titulo)}
              onClick={() => irPara(posicao)}
            />
          ))}
        </div>
      </div>

      <article
        key={passo.id}
        className="cartao walkthrough-cartao"
        onTouchStart={(evento) => {
          toqueX.current = evento.changedTouches[0]?.clientX ?? null;
        }}
        onTouchEnd={(evento) => {
          const inicio = toqueX.current;
          const fim = evento.changedTouches[0]?.clientX;
          toqueX.current = null;
          if (inicio == null || fim == null) return;
          const delta = fim - inicio;
          if (delta <= -48) irPara(indice + 1);
          if (delta >= 48) irPara(indice - 1);
        }}
      >
        <p className="walkthrough-icone-passo">
          <IconeClay nome={passo.icone} tamanho="lg" />
        </p>
        <h1 ref={tituloRef} tabIndex={-1}>
          {passo.titulo}
        </h1>
        <p className="lead">{passo.texto}</p>
        <Cena cena={passo.cena} textos={textos} idioma={idioma} />
        <ol className="walkthrough-como">
          {passo.como.map((linha, posicao) => (
            <li key={linha}>
              <span className="walkthrough-como-numero">{pecaComo(posicao)}</span>
              <span>{linha}</span>
            </li>
          ))}
        </ol>
      </article>

      <p className="sr-only" aria-live="polite">
        {passo.titulo}. {textos.passoDe(indice + 1, passos.length)}.
      </p>

      <div className={`walkthrough-nav${indice === 0 ? " walkthrough-nav-inicio" : ""}`}>
        {indice > 0 ? (
          <button className="botao botao-secundario" type="button" onClick={() => irPara(indice - 1)}>
            <TextoComIcone icone="voltar">{textos.voltar}</TextoComIcone>
          </button>
        ) : null}
        {ultimo ? (
          <Link className="botao" href={destinoFinal}>
            <TextoComIcone icone={destinoFinal !== "/" ? "voltar" : autenticado ? "inicio" : "entrar"}>
              {textoFinal}
            </TextoComIcone>
          </Link>
        ) : (
          <button className="botao" type="button" onClick={() => irPara(indice + 1)}>
            {textos.continuar}
          </button>
        )}
      </div>

      {ultimo ? null : (
        <Link className="walkthrough-pular" href={destinoFinal}>
          {textoPular}
        </Link>
      )}

      <EscolhaIdioma />
    </main>
  );
}
