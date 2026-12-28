"use client";

import { useState } from "react";
import { BlocoFaltando } from "@/componentes/evento/bloco-faltando";
import type { TelaEvento } from "@/componentes/evento/telas";
import { IconeClay, TituloComIcone } from "@/componentes/icone-clay";
import { useIdioma } from "@/componentes/provedor-idioma";
import { formatarDinheiro } from "@/lib/churrasco";
import { textoData } from "@/lib/quando";
import { nomeCalculoExibido, textoQuantidadeCalculo } from "@/lib/textos";
import type { EventoAberto, ItemPublico, TarefaPublica } from "@/lib/tipos";

export function TelaInicio({
  dados,
  faltando,
  onIr,
  onIrPix,
  mostrarFaltando,
}: {
  dados: EventoAberto;
  faltando: { compras: ItemPublico[]; tarefas: TarefaPublica[] };
  onIr: (tela: TelaEvento) => void;
  onIrPix: () => void;
  mostrarFaltando: boolean;
}) {
  const { idioma, textos } = useIdioma();
  const minhasCompras = dados.itens.filter((item) => item.compradores.some((pessoa) => pessoa.id === dados.eu.id));
  const minhasTarefas = dados.tarefas.filter((tarefa) =>
    tarefa.responsaveis.some((pessoa) => pessoa.id === dados.eu.id),
  );
  const pessoas =
    dados.churrasco.pessoasLista === dados.participantes.length
      ? textos.presencas(dados.participantes.length)
      : textos.presencasPessoas(dados.participantes.length, dados.churrasco.pessoasLista);
  const vePagamento = dados.organizador && dados.areas.pessoas;
  const faltaPagar =
    !vePagamento || dados.pagamento.custoPorPessoa == null
      ? 0
      : dados.participantes.filter((pessoa) => !pessoa.pago && !pessoa.isento).length;
  const [comprasAbertas, setComprasAbertas] = useState(true);
  const [tarefasAbertas, setTarefasAbertas] = useState(true);
  const comprasFeitas = minhasCompras.filter((item) => item.compraFeita).length;
  const tarefasFeitas = minhasTarefas.filter((tarefa) => tarefa.feita).length;
  const valorPendente =
    dados.pagamento.custoPorPessoa != null && !dados.eu.pago && !dados.eu.isento
      ? dados.pagamento.custoPorPessoa
      : null;

  return (
    <div className="inicio-evento">
      {valorPendente != null ? (
        <button className="pagar-inicio" type="button" onClick={onIrPix}>
          <IconeClay nome="pix" tamanho="sm" />
          <span className="pagar-inicio-texto">
            <span>{textos.faltaPagarCurto}</span>
            <strong>{formatarDinheiro(valorPendente)}</strong>
          </span>
          <span className="pagar-inicio-acao">{textos.pagarComPix}</span>
        </button>
      ) : null}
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
          <TituloComIcone icone="eu">{textos.oQueESeu}</TituloComIcone>
        </h2>
        {minhasCompras.length === 0 && minhasTarefas.length === 0 ? (
          <div className="vazio-seu">
            <p>{textos.semAssumir}</p>
            <p className="ajuda">
              {dados.areas.compras && dados.areas.tarefas
                ? textos.pegueCompraOuTarefa
                : dados.areas.compras
                  ? textos.pegueCompra
                  : dados.areas.tarefas
                    ? textos.pegueTarefa
                    : textos.seuApareceDepois}
            </p>
            {dados.areas.compras || dados.areas.tarefas ? (
              <div className="vazio-seu-acoes">
                {dados.areas.compras ? (
                  <button type="button" onClick={() => onIr("compras")}>
                    <IconeClay nome="compras" tamanho="sm" />
                    {textos.abrirCompras}
                  </button>
                ) : null}
                {dados.areas.tarefas ? (
                  <button type="button" onClick={() => onIr("tarefas")}>
                    <IconeClay nome="tarefas" tamanho="sm" />
                    {textos.abrirTarefas}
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
                  aria-label={comprasAbertas ? textos.minimizarCompras : textos.mostrarCompras}
                  onClick={() => setComprasAbertas((atual) => !atual)}
                >
                  <IconeClay nome="compras" tamanho="sm" />
                  <span className="seu-grupo-nome">
                    {textos.compras}
                    <span>
                      {comprasAbertas
                        ? minhasCompras.length
                        : textos.feitasDe(comprasFeitas, minhasCompras.length)}
                    </span>
                  </span>
                  <span className="seu-grupo-acao">{comprasAbertas ? textos.minimizar : textos.mostrar}</span>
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
                          <span className="seu-nome">{nomeCalculoExibido(item.nome, idioma)}</span>
                          <span className="seu-qtd">{item.quantidade ? textoQuantidadeCalculo(item.quantidade, idioma) : ""}</span>
                          <span className="seu-estado">
                            {item.compraFeita ? <span className="selo-feito">{textos.feito}</span> : null}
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
                  aria-label={tarefasAbertas ? textos.minimizarTarefas : textos.mostrarTarefas}
                  onClick={() => setTarefasAbertas((atual) => !atual)}
                >
                  <IconeClay nome="tarefas" tamanho="sm" />
                  <span className="seu-grupo-nome">
                    {textos.tarefas}
                    <span>
                      {tarefasAbertas
                        ? minhasTarefas.length
                        : textos.feitasDe(tarefasFeitas, minhasTarefas.length)}
                    </span>
                  </span>
                  <span className="seu-grupo-acao">{tarefasAbertas ? textos.minimizar : textos.mostrar}</span>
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
                            {tarefa.prazo ? ` · ${textos.ateData(textoData(tarefa.prazo))}` : ""}
                          </span>
                          <span className="seu-estado">
                            {tarefa.feita ? <span className="selo-feito">{textos.feita}</span> : null}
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
          <TituloComIcone icone="inicio">{textos.abrir}</TituloComIcone>
        </h2>
        <div className="grade-telas">
          {dados.areas.pessoas ? (
          <button className="grade-pessoas" type="button" onClick={() => onIr("pessoas")}>
            <IconeClay nome="pessoas" tamanho="lg" />
            {textos.pessoas}
            <span>
              {pessoas}
              {!vePagamento || dados.pagamento.custoPorPessoa == null ? null : faltaPagar === 0 ? (
                <span className="grade-telas-ok">{textos.caixaEmDia}</span>
              ) : (
                <span className="grade-telas-alerta">
                  <strong>{faltaPagar}</strong> {textos.semPagar}
                </span>
              )}
            </span>
          </button>
          ) : null}
          {dados.areas.compras ? (
          <button className="grade-compras" type="button" onClick={() => onIr("compras")}>
            <IconeClay nome="compras" tamanho="lg" />
            {textos.compras}
            <span>
              {dados.itens.length === 0 ? (
                dados.churrasco.pessoas === 0 ? (
                  textos.nenhumItemAinda
                ) : (
                  formatarDinheiro(dados.churrasco.totalGeral)
                )
              ) : faltando.compras.length === 0 ? (
                <span className="grade-telas-ok">{textos.tudoComComprador}</span>
              ) : (
                <span className="grade-telas-alerta">
                  <strong>{faltando.compras.length}</strong> {textos.semComprador}
                </span>
              )}
            </span>
          </button>
          ) : null}
          {dados.areas.tarefas ? (
          <button className="grade-tarefas" type="button" onClick={() => onIr("tarefas")}>
            <IconeClay nome="tarefas" tamanho="lg" />
            {textos.tarefas}
            <span>
              {dados.tarefas.length === 0 ? (
                textos.nenhumaAinda
              ) : faltando.tarefas.length === 0 ? (
                <span className="grade-telas-ok">{textos.todasCobertas}</span>
              ) : (
                <span className="grade-telas-alerta">
                  <strong>{faltando.tarefas.length}</strong> {textos.semNinguem}
                </span>
              )}
            </span>
          </button>
          ) : null}
          {dados.areas.brincadeiras ? (
          <button className="grade-brincadeiras" type="button" onClick={() => onIr("brincadeiras")}>
            <IconeClay nome="brincadeiras" tamanho="lg" />
            {textos.brincadeiras}
            <span>
              {dados.brincadeiras.length === 0
                ? textos.nenhumaAinda
                : textos.links(dados.brincadeiras.length)}
            </span>
          </button>
          ) : null}
          <button className="grade-compartilhar" type="button" onClick={() => onIr("compartilhar")}>
            <IconeClay nome="compartilhar" tamanho="lg" />
            {textos.compartilhar}
            <span>{textos.linkEResumo}</span>
          </button>
        </div>
      </section>
    </div>
  );
}
