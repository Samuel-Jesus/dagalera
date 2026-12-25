"use client";

import Link from "next/link";
import { useState } from "react";
import { BlocoFaltando } from "@/componentes/evento/bloco-faltando";
import type { TelaEvento } from "@/componentes/evento/telas";
import { IconeClay, TituloComIcone } from "@/componentes/icone-clay";
import { formatarDinheiro } from "@/lib/churrasco";
import { textoData } from "@/lib/quando";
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
  const vePagamento = dados.organizador && dados.areas.pessoas;
  const faltaPagar =
    !vePagamento || dados.pagamento.custoPorPessoa == null
      ? 0
      : dados.participantes.filter((pessoa) => !pessoa.pago && !pessoa.isento).length;
  const [comprasAbertas, setComprasAbertas] = useState(true);
  const [tarefasAbertas, setTarefasAbertas] = useState(true);
  const comprasFeitas = minhasCompras.filter((item) => item.compraFeita).length;
  const tarefasFeitas = minhasTarefas.filter((tarefa) => tarefa.feita).length;

  return (
    <div className="inicio-evento">
      {mostrarFaltando ? (
        <BlocoFaltando
          faltando={faltando}
          faltaPagar={faltaPagar}
          pagamentoDefinido={vePagamento && dados.pagamento.custoPorPessoa != null}
          onIr={onIr}
        />
      ) : null}
      <section className="cartao bloco cartao-inicio">
        <h2 className="titulo-secao">
          <TituloComIcone icone="eu">O que é seu</TituloComIcone>
        </h2>
        {minhasCompras.length === 0 && minhasTarefas.length === 0 ? (
          <div className="vazio-seu">
            <p>Você ainda não assumiu compra ou tarefa.</p>
            <p className="ajuda">
              {dados.areas.compras && dados.areas.tarefas
                ? "Pegue um item em Compras ou uma tarefa em Tarefas para acompanhar aqui."
                : dados.areas.compras
                  ? "Pegue um item em Compras para acompanhar aqui."
                  : dados.areas.tarefas
                    ? "Pegue uma tarefa em Tarefas para acompanhar aqui."
                    : "Quando o evento tiver compras ou tarefas, o que for seu aparece aqui."}
            </p>
            {dados.areas.compras || dados.areas.tarefas ? (
              <div className="vazio-seu-acoes">
                {dados.areas.compras ? (
                  <button type="button" onClick={() => onIr("compras")}>
                    <IconeClay nome="compras" tamanho="sm" />
                    Abrir compras
                  </button>
                ) : null}
                {dados.areas.tarefas ? (
                  <button type="button" onClick={() => onIr("tarefas")}>
                    <IconeClay nome="tarefas" tamanho="sm" />
                    Abrir tarefas
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : (
          <div className="lista-seu">
            {minhasCompras.length > 0 ? (
              <div className="seu-grupo seu-grupo-compras">
                <button
                  className="seu-grupo-titulo"
                  type="button"
                  aria-expanded={comprasAbertas}
                  aria-label={comprasAbertas ? "Minimizar compras" : "Mostrar compras"}
                  onClick={() => setComprasAbertas((atual) => !atual)}
                >
                  <IconeClay nome="compras" tamanho="sm" />
                  <span className="seu-grupo-nome">
                    Compras
                    <span>
                      {comprasAbertas
                        ? minhasCompras.length
                        : `${comprasFeitas} de ${minhasCompras.length} feitas`}
                    </span>
                  </span>
                  <span className="seu-grupo-acao">{comprasAbertas ? "Minimizar" : "Mostrar"}</span>
                </button>
                {comprasAbertas ? (
                  <ul className="lista-seu-itens">
                    {minhasCompras.map((item) => (
                      <li key={`compra-${item.id}`}>
                        <button
                          className={`link-seu${item.compraFeita ? " link-seu-feito" : ""}`}
                          type="button"
                          onClick={() => onIr("compras")}
                        >
                          <span className="seu-nome">{item.nome}</span>
                          <span className="seu-qtd">{item.quantidade ?? ""}</span>
                          <span className="seu-estado">
                            {item.compraFeita ? <span className="selo-feito">Feito</span> : null}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}
            {minhasTarefas.length > 0 ? (
              <div className="seu-grupo seu-grupo-tarefas">
                <button
                  className="seu-grupo-titulo"
                  type="button"
                  aria-expanded={tarefasAbertas}
                  aria-label={tarefasAbertas ? "Minimizar tarefas" : "Mostrar tarefas"}
                  onClick={() => setTarefasAbertas((atual) => !atual)}
                >
                  <IconeClay nome="tarefas" tamanho="sm" />
                  <span className="seu-grupo-nome">
                    Tarefas
                    <span>
                      {tarefasAbertas
                        ? minhasTarefas.length
                        : `${tarefasFeitas} de ${minhasTarefas.length} feitas`}
                    </span>
                  </span>
                  <span className="seu-grupo-acao">{tarefasAbertas ? "Minimizar" : "Mostrar"}</span>
                </button>
                {tarefasAbertas ? (
                  <ul className="lista-seu-itens">
                    {minhasTarefas.map((tarefa) => (
                      <li key={`tarefa-${tarefa.id}`}>
                        <button
                          className={`link-seu link-seu-tarefa${tarefa.feita ? " link-seu-feito" : ""}`}
                          type="button"
                          onClick={() => onIr("tarefas")}
                        >
                          <span className="seu-nome">
                            {tarefa.titulo}
                            {tarefa.prazo ? ` · até ${textoData(tarefa.prazo)}` : ""}
                          </span>
                          <span className="seu-estado">
                            {tarefa.feita ? <span className="selo-feito">Feita</span> : null}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}
          </div>
        )}
      </section>
      <section className="cartao bloco cartao-inicio">
        <h2 className="titulo-secao">
          <TituloComIcone icone="inicio">Abrir</TituloComIcone>
        </h2>
        <div className="grade-telas">
          {dados.areas.pessoas ? (
          <button className="grade-pessoas" type="button" onClick={() => onIr("pessoas")}>
            <IconeClay nome="pessoas" tamanho="lg" />
            Pessoas
            <span>
              {pessoas}
              {!vePagamento || dados.pagamento.custoPorPessoa == null ? null : faltaPagar === 0 ? (
                <span className="grade-telas-ok">Caixa em dia</span>
              ) : (
                <span className="grade-telas-alerta">
                  <strong>{faltaPagar}</strong> sem pagar
                </span>
              )}
            </span>
          </button>
          ) : null}
          {dados.areas.compras ? (
          <button className="grade-compras" type="button" onClick={() => onIr("compras")}>
            <IconeClay nome="compras" tamanho="lg" />
            Compras
            <span>
              {dados.itens.length === 0 ? (
                dados.churrasco.pessoas === 0 ? (
                  "Nenhum item ainda"
                ) : (
                  formatarDinheiro(dados.churrasco.totalGeral)
                )
              ) : faltando.compras.length === 0 ? (
                <span className="grade-telas-ok">Tudo com comprador</span>
              ) : (
                <span className="grade-telas-alerta">
                  <strong>{faltando.compras.length}</strong> sem comprador
                </span>
              )}
            </span>
          </button>
          ) : null}
          {dados.areas.tarefas ? (
          <button className="grade-tarefas" type="button" onClick={() => onIr("tarefas")}>
            <IconeClay nome="tarefas" tamanho="lg" />
            Tarefas
            <span>
              {dados.tarefas.length === 0 ? (
                "Nenhuma ainda"
              ) : faltando.tarefas.length === 0 ? (
                <span className="grade-telas-ok">Todas cobertas</span>
              ) : (
                <span className="grade-telas-alerta">
                  <strong>{faltando.tarefas.length}</strong> sem ninguém
                </span>
              )}
            </span>
          </button>
          ) : null}
          {dados.areas.brincadeiras ? (
          <button className="grade-brincadeiras" type="button" onClick={() => onIr("brincadeiras")}>
            <IconeClay nome="brincadeiras" tamanho="lg" />
            Brincadeiras
            <span>
              {dados.brincadeiras.length === 0
                ? "Nenhuma ainda"
                : `${dados.brincadeiras.length} ${dados.brincadeiras.length === 1 ? "link" : "links"}`}
            </span>
          </button>
          ) : null}
          <button className="grade-compartilhar" type="button" onClick={() => onIr("compartilhar")}>
            <IconeClay nome="compartilhar" tamanho="lg" />
            Compartilhar
            <span>Link e resumo</span>
          </button>
          <Link className="grade-conhecer" href={hrefWalkthrough(`/e/${dados.evento.id}`)}>
            <IconeClay nome="conhecer" tamanho="lg" />
            Como funciona
            <span>Como usar</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
