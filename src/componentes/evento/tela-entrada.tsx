"use client";

import { FormEvent } from "react";
import Link from "next/link";
import { FormularioEntrada } from "@/componentes/formulario-entrada";
import { IconeClay, TextoComIcone } from "@/componentes/icone-clay";
import { SeloStatusEvento } from "@/componentes/selo-status-evento";
import { textoQuandoLocal } from "@/lib/quando";
import { eventoAceitaMudanca, textoEventoFechado } from "@/lib/status-evento";
import type { EventoResumo } from "@/lib/tipos";
import { hrefWalkthrough } from "@/lib/walkthrough";

export function TelaEntrada({
  evento,
  nomeSalvo,
  modoEntrada,
  telefone,
  nome,
  erro,
  enviando,
  onTelefone,
  onNome,
  onModo,
  onSubmit,
  onSair,
}: {
  evento: EventoResumo;
  nomeSalvo: string | null;
  modoEntrada: "entrar" | "cadastrar";
  telefone: string;
  nome: string;
  erro: string;
  enviando: boolean;
  onTelefone: (valor: string) => void;
  onNome: (valor: string) => void;
  onModo: (modo: "entrar" | "cadastrar") => void;
  onSubmit: (evento: FormEvent) => void;
  onSair: () => void;
}) {
  return (
    <>
      <h1>{evento.nome}</h1>
      <p className="status-evento-linha">
        <SeloStatusEvento status={evento.status} />
      </p>
      {textoQuandoLocal(evento) ? (
        <p className="quando">
          <IconeClay nome="calendario" tamanho="sm" />
          {textoQuandoLocal(evento)}
        </p>
      ) : null}
      {!eventoAceitaMudanca(evento.status) ? (
        <p className="lead">{textoEventoFechado(evento.status)} Quem já estava na lista ainda consegue ver.</p>
      ) : (
        <p className="lead">
          {nomeSalvo
            ? `Você entra como ${nomeSalvo}.`
            : modoEntrada === "cadastrar"
              ? "Informe o telefone e o nome que deve aparecer na lista."
              : "Entre com o telefone para ver quem vai, as compras, as tarefas e as brincadeiras."}
        </p>
      )}
      {!eventoAceitaMudanca(evento.status) ? (
        <div className="acoes">
          <Link className="botao" href="/">
            <TextoComIcone icone="inicio">Meus eventos</TextoComIcone>
          </Link>
          <button className="botao botao-secundario" type="button" onClick={onSair}>
            <TextoComIcone icone="entrar">Entrar com outro telefone</TextoComIcone>
          </button>
        </div>
      ) : nomeSalvo ? (
        <form className="cartao" onSubmit={onSubmit}>
          {erro ? (
            <p className="erro" role="alert">
              {erro}
            </p>
          ) : null}
          <div className="acoes">
            <button className="botao" type="submit" disabled={enviando}>
              <TextoComIcone icone="entrar">{enviando ? "Entrando…" : "Entrar no evento"}</TextoComIcone>
            </button>
            <button className="botao botao-secundario" type="button" onClick={onSair}>
              <TextoComIcone icone="entrar">Entrar com outro telefone</TextoComIcone>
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
          onTelefone={onTelefone}
          onNome={onNome}
          onModo={onModo}
          onSubmit={onSubmit}
        />
      )}
      <p className="walkthrough-atalho">
        <Link href={hrefWalkthrough(`/e/${evento.id}`)}>
          <TextoComIcone icone="conhecer">Como funciona</TextoComIcone>
        </Link>
      </p>
    </>
  );
}
