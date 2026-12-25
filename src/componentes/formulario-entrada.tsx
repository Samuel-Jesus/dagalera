"use client";

import { FormEvent } from "react";
import { CampoTelefone } from "@/componentes/campo-telefone";
import { TextoComIcone } from "@/componentes/icone-clay";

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
  return (
    <form className="cartao" onSubmit={onSubmit}>
      {erro ? (
        <p className="erro" role="alert">
          {erro}
        </p>
      ) : null}
      <CampoTelefone id={`${idPrefixo}-telefone`} label="Telefone" valor={telefone} onChange={onTelefone} />
      {modo === "cadastrar" ? (
        <div className="campo">
          <label htmlFor={`${idPrefixo}-nome`}>Nome</label>
          <input
            id={`${idPrefixo}-nome`}
            type="text"
            autoComplete="name"
            autoCapitalize="words"
            placeholder="Como você quer aparecer na lista"
            value={nome}
            onChange={(evento) => onNome(evento.target.value)}
            required
            maxLength={80}
          />
        </div>
      ) : null}
      <p className="ajuda">Pode digitar com DDD. Não precisa de senha.</p>
      <div className="acoes">
        <button className="botao" type="submit" disabled={enviando}>
          <TextoComIcone icone={modo === "cadastrar" ? "cadastrar" : "entrar"}>
            {enviando ? (modo === "cadastrar" ? "Cadastrando…" : "Entrando…") : modo === "cadastrar" ? "Cadastrar" : textoEntrar}
          </TextoComIcone>
        </button>
        {modo === "entrar" ? (
          <button
            className="botao botao-secundario"
            type="button"
            onClick={() => onModo("cadastrar")}
          >
            <TextoComIcone icone="cadastrar">Cadastrar</TextoComIcone>
          </button>
        ) : (
          <button className="botao botao-secundario" type="button" onClick={() => onModo("entrar")}>
            <TextoComIcone icone="entrar">Já tenho conta</TextoComIcone>
          </button>
        )}
      </div>
    </form>
  );
}
