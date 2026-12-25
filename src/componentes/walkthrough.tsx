"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AvatarClay } from "@/componentes/avatar-clay";
import { IconeClay, TextoComIcone, type NomeIconeClay } from "@/componentes/icone-clay";
import { SeloStatusEvento } from "@/componentes/selo-status-evento";
import {
  destinoWalkthrough,
  indiceDoPasso,
  marcarWalkthroughVisto,
  PASSOS_WALKTHROUGH,
  type CenaWalkthrough,
} from "@/lib/walkthrough";

function pecaComo(indice: number) {
  return String(indice + 1);
}

function CenaBoasVindas() {
  const telas: { icone: NomeIconeClay; nome: string }[] = [
    { icone: "pessoas", nome: "Pessoas" },
    { icone: "compras", nome: "Compras" },
    { icone: "tarefas", nome: "Tarefas" },
    { icone: "brincadeiras", nome: "Brincadeiras" },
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

function CenaEntrar() {
  return (
    <>
      <p className="walkthrough-campo-falso">
        <span>Telefone</span>
        <span>(11) 98765-4321</span>
      </p>
      <p className="walkthrough-botao-exemplo">
        <TextoComIcone icone="entrar">Entrar</TextoComIcone>
      </p>
      <p className="walkthrough-apoio">Pode digitar com DDD. Não precisa de senha.</p>
    </>
  );
}

function CenaEvento() {
  return (
    <>
      <div className="walkthrough-evento">
        <span className="mostrador-data">
          <span className="mostrador-data-mes">jan</span>
          <span className="mostrador-data-dia">12</span>
          <span className="mostrador-data-ano">2027</span>
        </span>
        <span className="walkthrough-evento-texto">
          <span className="walkthrough-evento-topo">
            <span>Churrasco de domingo</span>
            <SeloStatusEvento status="planejando" />
          </span>
          <span className="walkthrough-apoio">às 13:00</span>
          <span className="walkthrough-apoio">Quintal da Ana</span>
        </span>
      </div>
      <p className="walkthrough-botao-exemplo walkthrough-botao-exemplo-apoio">
        <TextoComIcone icone="copiar">Copiar link</TextoComIcone>
      </p>
    </>
  );
}

function CenaPresenca() {
  return (
    <ul className="walkthrough-pessoas">
      <li>
        <span className="pessoa-identidade">
          <AvatarClay id="ana-walk" nome="Ana" tamanho="sm" />
          <span>Ana</span>
        </span>
        <span className="selo-organiza">Organiza</span>
      </li>
      <li className="eu">
        <span className="pessoa-identidade">
          <AvatarClay id="voce-walk" nome="Você" tamanho="sm" />
          <span>Você · Bia</span>
        </span>
        <span className="selo-falta">Falta pagar</span>
      </li>
      <li>
        <span className="pessoa-identidade">
          <AvatarClay id="caio-walk" nome="Caio" tamanho="sm" />
          <span>Caio</span>
        </span>
        <span className="selo-pago">Pago</span>
      </li>
    </ul>
  );
}

function CenaCompras() {
  return (
    <>
      <div className="walkthrough-item">
        <div className="walkthrough-item-topo">
          <strong>Gelo</strong>
          <span className="walkthrough-qtd">2 sacos</span>
          <span className="walkthrough-pendente">
            <IconeClay nome="aviso" tamanho="sm" />
            Quem vai?
          </span>
        </div>
        <p className="walkthrough-botao-exemplo">
          <TextoComIcone icone="compras">Eu compro</TextoComIcone>
        </p>
      </div>
      <div className="walkthrough-item walkthrough-item-feito">
        <div className="walkthrough-item-topo">
          <strong>Picanha</strong>
          <span className="walkthrough-tag">Churrasco</span>
        </div>
        <p className="walkthrough-quem">
          <AvatarClay id="ana-walk" nome="Ana" tamanho="sm" />
          Ana
        </p>
      </div>
      <p className="walkthrough-total">
        <span>Total aproximado</span>
        <strong>R$ 486,00</strong>
      </p>
    </>
  );
}

function CenaTarefas() {
  return (
    <>
      <div className="walkthrough-item">
        <div className="walkthrough-item-topo">
          <strong>Buscar o som</strong>
          <span className="walkthrough-pendente">
            <IconeClay nome="aviso" tamanho="sm" />
            Falta alguém fazer
          </span>
        </div>
        <p className="walkthrough-botao-exemplo">
          <TextoComIcone icone="tarefas">Eu faço</TextoComIcone>
        </p>
      </div>
      <div className="walkthrough-item walkthrough-item-feito">
        <div className="walkthrough-item-topo">
          <strong>Montar a mesa</strong>
          <span className="walkthrough-feito">
            <IconeClay nome="feito" tamanho="sm" />
            Feita
          </span>
        </div>
      </div>
    </>
  );
}

function CenaPagamento() {
  return (
    <>
      <div className="caixa-grade">
        <div className="caixa-bloco caixa-total-bloco">
          <p className="caixa-rotulo">Total</p>
          <p className="caixa-total">R$ 240</p>
        </div>
        <div className="caixa-bloco caixa-entrou">
          <p className="caixa-rotulo">Arrecadado</p>
          <p className="caixa-valor">R$ 160</p>
        </div>
        <div className="caixa-bloco caixa-falta">
          <p className="caixa-rotulo">Falta</p>
          <p className="caixa-valor">R$ 80</p>
        </div>
      </div>
      <p className="walkthrough-pix">
        <IconeClay nome="pix" tamanho="sm" />
        <span>
          <span className="walkthrough-apoio">Chave Pix</span>
          festa@organiza
        </span>
      </p>
    </>
  );
}

function CenaCombinados() {
  return (
    <>
      <div className="walkthrough-item walkthrough-item-feito">
        <div className="walkthrough-item-topo">
          <strong>Queimada</strong>
          <span className="walkthrough-mais-votada">Mais votada · lembrar de fazer</span>
        </div>
        <p className="walkthrough-origem">
          <IconeClay nome="youtube" tamanho="sm" />
          YouTube · 4 votos
        </p>
        <p className="walkthrough-botao-exemplo">
          <TextoComIcone icone="voto">Quero essa</TextoComIcone>
        </p>
      </div>
      <p className="walkthrough-aviso-sino">
        <IconeClay nome="notificacao" tamanho="sm" />
        Ana vai comprar o gelo.
      </p>
    </>
  );
}

function CenaComecar() {
  return (
    <ul className="walkthrough-papeis">
      <li>
        <IconeClay nome="eu" tamanho="sm" />
        <span>
          <strong>Convidado</strong>
          Confirma presença, pega uma compra ou uma tarefa e vota nas brincadeiras.
        </span>
      </li>
      <li>
        <IconeClay nome="ajustes" tamanho="sm" />
        <span>
          <strong>Organizador</strong>
          Monta o evento, chama o grupo e vê o que ainda falta cobrir.
        </span>
      </li>
    </ul>
  );
}

function Cena({ cena }: { cena: CenaWalkthrough }) {
  return (
    <div className="walkthrough-cena" aria-hidden="true">
      <p className="walkthrough-exemplo">Exemplo</p>
      {cena === "boas-vindas" ? <CenaBoasVindas /> : null}
      {cena === "entrar" ? <CenaEntrar /> : null}
      {cena === "evento" ? <CenaEvento /> : null}
      {cena === "presenca" ? <CenaPresenca /> : null}
      {cena === "compras" ? <CenaCompras /> : null}
      {cena === "tarefas" ? <CenaTarefas /> : null}
      {cena === "pagamento" ? <CenaPagamento /> : null}
      {cena === "combinados" ? <CenaCombinados /> : null}
      {cena === "comecar" ? <CenaComecar /> : null}
    </div>
  );
}

export function Walkthrough({ passoInicial, voltar }: { passoInicial?: string; voltar?: string }) {
  const [indice, setIndice] = useState(() => indiceDoPasso(passoInicial));
  const [autenticado, setAutenticado] = useState(false);
  const tituloRef = useRef<HTMLHeadingElement>(null);
  const toqueX = useRef<number | null>(null);
  const primeiroPasso = useRef(true);
  const passo = PASSOS_WALKTHROUGH[indice];
  const ultimo = indice === PASSOS_WALKTHROUGH.length - 1;
  const destinoFinal = destinoWalkthrough(voltar);
  const textoFinal = destinoFinal !== "/" ? "Voltar ao evento" : autenticado ? "Ver seus eventos" : "Entrar";
  const textoPular = destinoFinal !== "/" ? "Pular e voltar" : "Pular e entrar";

  const irPara = useCallback(
    (proximo: number) => {
      const limite = Math.min(Math.max(proximo, 0), PASSOS_WALKTHROUGH.length - 1);
      setIndice(limite);
      const id = PASSOS_WALKTHROUGH[limite].id;
      const params = new URLSearchParams();
      if (limite > 0) params.set("passo", id);
      if (voltar) params.set("voltar", voltar);
      const query = params.toString();
      window.history.replaceState(null, "", query ? `/conhecer?${query}` : "/conhecer");
    },
    [voltar],
  );

  useEffect(() => {
    marcarWalkthroughVisto();
  }, []);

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
        irPara(PASSOS_WALKTHROUGH.length - 1);
      }
    }
    document.addEventListener("keydown", tecla);
    return () => document.removeEventListener("keydown", tecla);
  }, [indice, irPara]);

  return (
    <main className="pagina pagina-walkthrough">
      <Link className="marca" href={destinoFinal}>
        <IconeClay nome="festa" tamanho="sm" />
        DaGalera Eventos
      </Link>

      <div className="walkthrough-progresso">
        <p className="walkthrough-passo">
          Passo {indice + 1} de {PASSOS_WALKTHROUGH.length}
        </p>
        <div className="walkthrough-pontos" role="group" aria-label="Passos do walkthrough">
          {PASSOS_WALKTHROUGH.map((item, posicao) => (
            <button
              key={item.id}
              className={`walkthrough-ponto${posicao === indice ? " ativo" : ""}`}
              type="button"
              aria-current={posicao === indice ? "step" : undefined}
              aria-label={`Ir para o passo ${posicao + 1}: ${item.titulo}`}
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
        <Cena cena={passo.cena} />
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
        {passo.titulo}. Passo {indice + 1} de {PASSOS_WALKTHROUGH.length}.
      </p>

      <div className={`walkthrough-nav${indice === 0 ? " walkthrough-nav-inicio" : ""}`}>
        {indice > 0 ? (
          <button className="botao botao-secundario" type="button" onClick={() => irPara(indice - 1)}>
            <TextoComIcone icone="voltar">Voltar</TextoComIcone>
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
            Continuar
          </button>
        )}
      </div>

      {ultimo ? null : (
        <Link className="walkthrough-pular" href={destinoFinal}>
          {textoPular}
        </Link>
      )}
    </main>
  );
}
