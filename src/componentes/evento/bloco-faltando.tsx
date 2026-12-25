"use client";

import { IconeClay, TituloComIcone, type NomeIconeClay } from "@/componentes/icone-clay";
import type { TelaEvento } from "@/componentes/evento/telas";
import type { ItemPublico, TarefaPublica } from "@/lib/tipos";

const LIMITE_NOMES = 3;

function nomesDosItens(itens: ItemPublico[]): string[] {
  return itens.map((item) => (item.quantidade ? `${item.nome} · ${item.quantidade}` : item.nome));
}

function LinhaFaltando({
  icone,
  tipo,
  tom,
  quantidade,
  falta,
  nomes = [],
  caminho,
  onAbrir,
}: {
  icone: NomeIconeClay;
  tipo: string;
  tom: "pagamento" | "compras" | "tarefas";
  quantidade: number;
  falta: string;
  nomes?: string[];
  caminho: string;
  onAbrir: () => void;
}) {
  const visiveis = nomes.slice(0, LIMITE_NOMES);
  const resto = nomes.length - visiveis.length;
  const resumo = `${quantidade} ${falta}`;

  return (
    <button
      className={`linha-faltando linha-faltando-${tom}`}
      type="button"
      onClick={onAbrir}
      aria-label={`${resumo}. ${caminho}`}
    >
      <IconeClay nome={icone} tamanho="sm" />
      <span className="linha-faltando-texto">
        <span className="linha-faltando-cabeca">
          <span className="linha-faltando-tipo">{tipo}</span>
          <span className="linha-faltando-caminho">{caminho}</span>
        </span>
        <span className="linha-faltando-falta">
          <strong className="linha-faltando-numero">{quantidade}</strong>
          <span>{falta}</span>
        </span>
        {visiveis.length > 0 ? (
          <span className="linha-faltando-nomes">
            {visiveis.map((nome, indice) => (
              <span key={`${nome}-${indice}`} className="linha-faltando-nome">
                {nome}
              </span>
            ))}
            {resto > 0 ? <span className="linha-faltando-nome">e mais {resto}</span> : null}
          </span>
        ) : null}
      </span>
    </button>
  );
}

export function BlocoFaltando({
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
  const vazio = faltando.compras.length === 0 && faltando.tarefas.length === 0 && faltaPagar === 0;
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
        <TituloComIcone icone="aviso">O que ainda falta</TituloComIcone>
      </h2>
      <div className="faltando">
        {faltaPagar > 0 ? (
          <LinhaFaltando
            icone="pagamento"
            tipo="Pagamento"
            tom="pagamento"
            quantidade={faltaPagar}
            falta={faltaPagar === 1 ? "pessoa ainda não pagou" : "pessoas ainda não pagaram"}
            caminho="Abrir pessoas"
            onAbrir={() => onIr("pessoas")}
          />
        ) : null}
        {faltando.compras.length > 0 ? (
          <LinhaFaltando
            icone="compras"
            tipo="Compras"
            tom="compras"
            quantidade={faltando.compras.length}
            falta={faltando.compras.length === 1 ? "item sem comprador" : "itens sem comprador"}
            nomes={nomesDosItens(faltando.compras)}
            caminho="Abrir compras"
            onAbrir={() => onIr("compras")}
          />
        ) : null}
        {faltando.tarefas.length > 0 ? (
          <LinhaFaltando
            icone="tarefas"
            tipo="Tarefas"
            tom="tarefas"
            quantidade={faltando.tarefas.length}
            falta={faltando.tarefas.length === 1 ? "tarefa sem ninguém" : "tarefas sem ninguém"}
            nomes={faltando.tarefas.map((tarefa) => tarefa.titulo)}
            caminho="Abrir tarefas"
            onAbrir={() => onIr("tarefas")}
          />
        ) : null}
      </div>
    </section>
  );
}
