"use client";

import { FormEvent } from "react";
import Link from "next/link";
import { EscolhaIdioma } from "@/componentes/escolha-idioma";
import { FormularioEntrada } from "@/componentes/formulario-entrada";
import { InstalarApp } from "@/componentes/instalar-app";
import { IconeClay, TextoComIcone } from "@/componentes/icone-clay";
import { useIdioma } from "@/componentes/provedor-idioma";
import { SeloStatusEvento } from "@/componentes/selo-status-evento";
import { textoQuandoLocal } from "@/lib/quando";
import { eventoAceitaMudanca } from "@/lib/status-evento";
import { textoEventoFechadoIdioma } from "@/lib/textos";
import type { EventoResumo } from "@/lib/tipos";
import { traduzirErro } from "@/lib/traduzir-erro";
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
  const { idioma, textos } = useIdioma();
  const quando = textoQuandoLocal(evento, idioma);
  return (
    <>
      <h1>{evento.nome}</h1>
      <p className="status-evento-linha">
        <SeloStatusEvento status={evento.status} />
      </p>
      {quando ? (
        <p className="quando">
          <IconeClay nome="calendario" tamanho="sm" />
          {quando}
        </p>
      ) : null}
      {!eventoAceitaMudanca(evento.status) ? (
        <p className="lead">
          {textoEventoFechadoIdioma(evento.status, idioma)} {textos.eventoFechadoPodeVer}
        </p>
      ) : (
        <p className="lead">
          {nomeSalvo
            ? textos.entraComo(nomeSalvo)
            : modoEntrada === "cadastrar"
              ? textos.entrarLeadCadastro
              : textos.entrarEventoLead}
        </p>
      )}
      {!eventoAceitaMudanca(evento.status) ? (
        <div className="acoes">
          <Link className="botao" href="/">
            <TextoComIcone icone="inicio">{textos.meusEventos}</TextoComIcone>
          </Link>
          <button className="botao botao-secundario" type="button" onClick={onSair}>
            <TextoComIcone icone="entrar">{textos.outroTelefone}</TextoComIcone>
          </button>
        </div>
      ) : nomeSalvo ? (
        <form className="cartao" onSubmit={onSubmit}>
          {erro ? (
            <p className="erro" role="alert">
              {traduzirErro(erro, idioma)}
            </p>
          ) : null}
          <div className="acoes">
            <button className="botao" type="submit" disabled={enviando}>
              <TextoComIcone icone="entrar">{enviando ? textos.entrando : textos.entrarNoEvento}</TextoComIcone>
            </button>
            <button className="botao botao-secundario" type="button" onClick={onSair}>
              <TextoComIcone icone="entrar">{textos.outroTelefone}</TextoComIcone>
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
          textoEntrar={textos.entrarNoEvento}
          idPrefixo="evento"
          onTelefone={onTelefone}
          onNome={onNome}
          onModo={onModo}
          onSubmit={onSubmit}
        />
      )}
      <EscolhaIdioma />
      <p className="walkthrough-atalho">
        <Link href={hrefWalkthrough(`/e/${evento.id}`)}>
          <TextoComIcone icone="conhecer">{textos.comoFunciona}</TextoComIcone>
        </Link>
      </p>
      <InstalarApp />
    </>
  );
}
