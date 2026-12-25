"use client";

import { IconeClay, TituloComIcone, type NomeIconeClay } from "@/componentes/icone-clay";
import type { TelaEvento } from "@/componentes/evento/telas";
import { useIdioma } from "@/componentes/provedor-idioma";
import type { Idioma } from "@/lib/idioma";
import { nomeCalculoExibido, textoQuantidadeCalculo } from "@/lib/textos";
import type { ItemPublico, TarefaPublica } from "@/lib/tipos";

const LIMITE_NOMES = 3;

function nomesDosItens(itens: ItemPublico[], idioma: Idioma): string[] {
  return itens.map((item) => {
    const nome = nomeCalculoExibido(item.nome, idioma);
    const quantidade = item.quantidade ? textoQuantidadeCalculo(item.quantidade, idioma) : "";
    return quantidade ? `${nome} · ${quantidade}` : nome;
  });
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
  eMais,
}: {
  icone: NomeIconeClay;
  tipo: string;
  tom: "pagamento" | "compras" | "tarefas";
  quantidade: number;
  falta: string;
  nomes?: string[];
  caminho: string;
  onAbrir: () => void;
  eMais: (n: number) => string;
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
            {resto > 0 ? <span className="linha-faltando-nome">{eMais(resto)}</span> : null}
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
  const { idioma, textos } = useIdioma();
  const vazio = faltando.compras.length === 0 && faltando.tarefas.length === 0 && faltaPagar === 0;
  if (vazio) {
    return (
      <p className="ok faixa-inicio" id="faltando">
        {pagamentoDefinido ? textos.cobertosPagamento : textos.cobertos}
      </p>
    );
  }

  return (
    <section className="cartao bloco cartao-inicio" id="faltando">
      <h2 className="titulo-secao">
        <TituloComIcone icone="aviso">{textos.oQueAindaFalta}</TituloComIcone>
      </h2>
      <div className="faltando">
        {faltaPagar > 0 ? (
          <LinhaFaltando
            icone="pagamento"
            tipo={textos.pagamento}
            tom="pagamento"
            quantidade={faltaPagar}
            falta={faltaPagar === 1 ? textos.pessoaNaoPagou : textos.pessoasNaoPagaram}
            caminho={textos.abrirPessoas}
            onAbrir={() => onIr("pessoas")}
            eMais={textos.eMais}
          />
        ) : null}
        {faltando.compras.length > 0 ? (
          <LinhaFaltando
            icone="compras"
            tipo={textos.compras}
            tom="compras"
            quantidade={faltando.compras.length}
            falta={faltando.compras.length === 1 ? textos.itemSemComprador : textos.itensSemComprador}
            nomes={nomesDosItens(faltando.compras, idioma)}
            caminho={textos.abrirCompras}
            onAbrir={() => onIr("compras")}
            eMais={textos.eMais}
          />
        ) : null}
        {faltando.tarefas.length > 0 ? (
          <LinhaFaltando
            icone="tarefas"
            tipo={textos.tarefas}
            tom="tarefas"
            quantidade={faltando.tarefas.length}
            falta={faltando.tarefas.length === 1 ? textos.tarefaSemNinguem : textos.tarefasSemNinguem}
            nomes={faltando.tarefas.map((tarefa) => tarefa.titulo)}
            caminho={textos.abrirTarefas}
            onAbrir={() => onIr("tarefas")}
            eMais={textos.eMais}
          />
        ) : null}
      </div>
    </section>
  );
}
