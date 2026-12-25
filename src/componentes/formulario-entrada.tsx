"use client";

import { FormEvent } from "react";
import { CampoTelefone } from "@/componentes/campo-telefone";
import { useIdioma } from "@/componentes/provedor-idioma";
import { TextoComIcone } from "@/componentes/icone-clay";
import { traduzirErro } from "@/lib/traduzir-erro";

export function FormularioEntrada({
  modo,
  telefone,
  nome,
  erro,
  enviando,
  textoEntrar,
  idPrefixo,
  onTelefone,
  onNome,
  onModo,
  onSubmit,
}: {
  modo: "entrar" | "cadastrar";
  telefone: string;
  nome: string;
  erro: string;
  enviando: boolean;
  textoEntrar: string;
  idPrefixo: string;
  onTelefone: (valor: string) => void;
  onNome: (valor: string) => void;
  onModo: (modo: "entrar" | "cadastrar") => void;
  onSubmit: (evento: FormEvent) => void;
}) {
  const { idioma, textos } = useIdioma();
  return (
    <form className="cartao" onSubmit={onSubmit}>
      {erro ? (
        <p className="erro" role="alert">
          {traduzirErro(erro, idioma)}
        </p>
      ) : null}
      <CampoTelefone id={`${idPrefixo}-telefone`} label={textos.telefone} valor={telefone} onChange={onTelefone} />
      {modo === "cadastrar" ? (
        <div className="campo">
          <label htmlFor={`${idPrefixo}-nome`}>{textos.nome}</label>
          <input
            id={`${idPrefixo}-nome`}
            type="text"
            autoComplete="name"
            autoCapitalize="words"
            placeholder={textos.comoAparecer}
            value={nome}
            onChange={(evento) => onNome(evento.target.value)}
            required
            maxLength={80}
          />
        </div>
      ) : null}
      <p className="ajuda">{textos.ajudaTelefone}</p>
      <div className="acoes">
        <button className="botao" type="submit" disabled={enviando}>
          <TextoComIcone icone={modo === "cadastrar" ? "cadastrar" : "entrar"}>
            {enviando ? (modo === "cadastrar" ? textos.cadastrando : textos.entrando) : modo === "cadastrar" ? textos.cadastrar : textoEntrar}
          </TextoComIcone>
        </button>
        {modo === "entrar" ? (
          <button
            className="botao botao-secundario"
            type="button"
            onClick={() => onModo("cadastrar")}
          >
            <TextoComIcone icone="cadastrar">{textos.cadastrar}</TextoComIcone>
          </button>
        ) : (
          <button className="botao botao-secundario" type="button" onClick={() => onModo("entrar")}>
            <TextoComIcone icone="entrar">{textos.jaTenhoConta}</TextoComIcone>
          </button>
        )}
      </div>
    </form>
  );
}
