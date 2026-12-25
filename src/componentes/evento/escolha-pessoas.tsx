"use client";

import { useId, useState } from "react";
import { AvatarClay } from "@/componentes/avatar-clay";
import { useIdioma } from "@/componentes/provedor-idioma";
import type { PessoaPublica } from "@/lib/tipos";

function chaveDoNome(nome: string): string {
  return nome
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLocaleLowerCase("pt-BR")
    .trim();
}

export function EscolhaPessoas({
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
  const { textos } = useIdioma();
  const campoId = useId();
  const [busca, setBusca] = useState("");
  const disponiveis = participantes.filter((pessoa) => !ocupados.some((atual) => atual.id === pessoa.id));
  const termo = chaveDoNome(busca);
  const encontradas = termo
    ? disponiveis.filter((pessoa) => chaveDoNome(pessoa.nome).includes(termo))
    : disponiveis;

  return (
    <div className="escolha-bloco">
      {disponiveis.length === 0 ? <p className="ajuda">{textos.todoMundoAqui}</p> : null}
      {disponiveis.length > 0 ? (
        <div className="campo escolha-busca">
          <label htmlFor={campoId}>{textos.buscarNome}</label>
          <input
            id={campoId}
            type="search"
            value={busca}
            placeholder={textos.digiteNome}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            onChange={(evento) => setBusca(evento.target.value)}
          />
        </div>
      ) : null}
      {disponiveis.length > 0 && encontradas.length === 0 ? (
        <p className="ajuda">{textos.nenhumNome}</p>
      ) : null}
      <div className="escolha">
        {encontradas.map((pessoa) => (
          <button
            key={pessoa.id}
            className="botao-mini"
            type="button"
            disabled={enviando}
            onClick={() => void onEscolher(pessoa.id)}
          >
            <AvatarClay id={pessoa.id} nome={pessoa.nome} tamanho="sm" />
            <span className="escolha-nome">{pessoa.nome}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
