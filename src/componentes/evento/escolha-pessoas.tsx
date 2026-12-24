"use client";

import { AvatarClay } from "@/componentes/avatar-clay";
import type { PessoaPublica } from "@/lib/tipos";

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
