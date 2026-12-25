"use client";

import Link from "next/link";
import { BlocoFaltando } from "@/componentes/evento/bloco-faltando";
import type { TelaEvento } from "@/componentes/evento/telas";
import { IconeClay, TituloComIcone } from "@/componentes/icone-clay";
import { formatarDinheiro } from "@/lib/churrasco";
import type { EventoAberto, ItemPublico, TarefaPublica } from "@/lib/tipos";
import { hrefWalkthrough } from "@/lib/walkthrough";

export function TelaInicio({
  dados,
  faltando,
  onIr,
  mostrarFaltando,
}: {
  dados: EventoAberto;
  faltando: { compras: ItemPublico[]; tarefas: TarefaPublica[] };
  onIr: (tela: TelaEvento) => void;
  mostrarFaltando: boolean;
}) {
  const minhasCompras = dados.itens.filter((item) => item.compradores.some((pessoa) => pessoa.id === dados.eu.id));
  const minhasTarefas = dados.tarefas.filter((tarefa) =>
    tarefa.responsaveis.some((pessoa) => pessoa.id === dados.eu.id),
  );
  const pessoas =
    dados.churrasco.pessoasLista === dados.participantes.length
      ? `${dados.participantes.length} ${dados.participantes.length === 1 ? "presença" : "presenças"}`
      : `${dados.participantes.length} presenças · ${dados.churrasco.pessoasLista} pessoas`;

  return (
    <div className="inicio-evento">
      {mostrarFaltando ? (
        <BlocoFaltando
          faltando={faltando}
          faltaPagar={
            dados.pagamento.custoPorPessoa == null
              ? 0
              : dados.participantes.filter((pessoa) => !pessoa.pago && !pessoa.isento).length
          }
          pagamentoDefinido={dados.pagamento.custoPorPessoa != null}
          onIr={onIr}
        />
      ) : null}
      <section className="cartao bloco cartao-inicio">
        <h2 className="titulo-secao">
          <TituloComIcone icone="inicio">Abrir</TituloComIcone>
        </h2>
        <div className="grade-telas">
          <button type="button" onClick={() => onIr("pessoas")}>
            <IconeClay nome="pessoas" tamanho="lg" />
            Pessoas
            <span>
              {dados.pagamento.custoPorPessoa == null
                ? pessoas
                : dados.participantes.every((pessoa) => pessoa.pago || pessoa.isento)
                  ? `${pessoas} · caixa em dia`
                  : `${pessoas} · ${dados.participantes.filter((pessoa) => !pessoa.pago && !pessoa.isento).length} falta pagar`}
            </span>
          </button>
          <button type="button" onClick={() => onIr("compras")}>
            <IconeClay nome="compras" tamanho="lg" />
            Compras
            <span>
              {dados.itens.length === 0
                ? dados.churrasco.pessoas === 0
                  ? "Nenhum item ainda"
                  : formatarDinheiro(dados.churrasco.totalGeral)
                : faltando.compras.length === 0
                  ? "Tudo com comprador"
                  : `${faltando.compras.length} sem comprador`}
            </span>
          </button>
          <button type="button" onClick={() => onIr("tarefas")}>
            <IconeClay nome="tarefas" tamanho="lg" />
            Tarefas
            <span>
              {dados.tarefas.length === 0
                ? "Nenhuma ainda"
                : faltando.tarefas.length === 0
                  ? "Todas cobertas"
                  : `${faltando.tarefas.length} sem ninguém`}
            </span>
          </button>
          <button type="button" onClick={() => onIr("brincadeiras")}>
            <IconeClay nome="brincadeiras" tamanho="lg" />
            Brincadeiras
            <span>
              {dados.brincadeiras.length === 0
                ? "Nenhuma ainda"
                : `${dados.brincadeiras.length} ${dados.brincadeiras.length === 1 ? "link" : "links"}`}
            </span>
          </button>
          <button type="button" onClick={() => onIr("compartilhar")}>
            <IconeClay nome="compartilhar" tamanho="lg" />
            Compartilhar
            <span>Link e resumo</span>
          </button>
          <Link href={hrefWalkthrough(`/e/${dados.evento.id}`)}>
            <IconeClay nome="conhecer" tamanho="lg" />
            Como funciona
            <span>O que o app faz e como usar</span>
          </Link>
        </div>
      </section>
      <section className="cartao bloco cartao-inicio">
        <h2 className="titulo-secao">
          <TituloComIcone icone="eu">O que é seu</TituloComIcone>
        </h2>
        {minhasCompras.length === 0 && minhasTarefas.length === 0 ? (
          <p className="vazio">Você ainda não assumiu compra ou tarefa.</p>
        ) : (
          <ul className="lista">
            {minhasCompras.map((item) => (
              <li key={`compra-${item.id}`}>
                <button className="link-evento" type="button" onClick={() => onIr("compras")}>
                  <IconeClay nome="compras" tamanho="sm" />
                  Comprar {item.nome}
                </button>
              </li>
            ))}
            {minhasTarefas.map((tarefa) => (
              <li key={`tarefa-${tarefa.id}`}>
                <button className="link-evento" type="button" onClick={() => onIr("tarefas")}>
                  <IconeClay nome="tarefas" tamanho="sm" />
                  Tarefa · {tarefa.titulo}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
