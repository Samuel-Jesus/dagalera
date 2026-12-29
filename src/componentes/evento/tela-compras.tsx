"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { BlocoChurrasco } from "@/componentes/bloco-churrasco";
import { BlocoNotasCompra } from "@/componentes/bloco-notas-compra";
import type { EnviarAcao, EnviarFormulario } from "@/componentes/evento/acoes";
import { CartaoItem } from "@/componentes/evento/cartao-item";
import { GavetaFormulario } from "@/componentes/evento/gaveta-formulario";
import { CamposTags, FiltroTags } from "@/componentes/evento/tags-item";
import { ResumoLista } from "@/componentes/evento/resumo-lista";
import { pesoItem } from "@/componentes/evento/telas";
import { IconeClay, TextoComIcone, TituloComIcone } from "@/componentes/icone-clay";
import { useIdioma } from "@/componentes/provedor-idioma";
import type { PrecosChurrasco } from "@/lib/churrasco";
import { dinheiroDaMascara, mascaraDinheiro } from "@/lib/dinheiro";
import { mesmaTag, TAG_CHURRASCO, tagsDaLista } from "@/lib/tags-item";
import type { Idioma } from "@/lib/idioma";
import { nomeCalculoExibido, textoTag } from "@/lib/textos";
import type { EventoAberto, ItemPublico } from "@/lib/tipos";

function chaveBusca(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLocaleLowerCase("pt-BR")
    .trim();
}

function itemCombinaBusca(item: ItemPublico, termo: string, idioma: Idioma): boolean {
  if (!termo) return true;
  const partes = [
    item.nome,
    nomeCalculoExibido(item.nome, idioma),
    item.quantidade ?? "",
    item.observacao ?? "",
    ...(item.tags ?? []),
    ...(item.tags ?? []).map((tag) => textoTag(tag, idioma)),
    ...item.compradores.map((pessoa) => pessoa.nome),
  ];
  return partes.some((parte) => chaveBusca(parte).includes(termo));
}

export function TelaCompras({
  dados,
  eventoId,
  eventoAberto,
  podeOrganizar,
  enviando,
  nomeItem,
  quantidadeItem,
  precoItem,
  observacaoItem,
  escolha,
  menuAberto,
  onNomeItem,
  onQuantidadeItem,
  onPrecoItem,
  onObservacaoItem,
  onEscolha,
  onMenuAberto,
  enviar,
  enviarFormulario,
  setAviso,
  onSalvarChurrasco,
  onLevarChurrascoParaLista,
}: {
  dados: EventoAberto;
  eventoId: string;
  eventoAberto: boolean;
  podeOrganizar: boolean;
  enviando: boolean;
  nomeItem: string;
  quantidadeItem: string;
  precoItem: string;
  observacaoItem: string;
  escolha: string | null;
  menuAberto: string | null;
  onNomeItem: (valor: string) => void;
  onQuantidadeItem: (valor: string) => void;
  onPrecoItem: (valor: string) => void;
  onObservacaoItem: (valor: string) => void;
  onEscolha: (valor: string | null) => void;
  onMenuAberto: (valor: string | null) => void;
  enviar: EnviarAcao;
  enviarFormulario: EnviarFormulario;
  setAviso: (valor: string) => void;
  onSalvarChurrasco: (bebemCerveja: number, precos: PrecosChurrasco) => Promise<boolean>;
  onLevarChurrascoParaLista: () => Promise<boolean>;
}) {
  const { idioma, textos } = useIdioma();
  const [adicionandoItem, setAdicionandoItem] = useState(false);
  const [adicionandoOcupado, setAdicionandoOcupado] = useState(false);
  const [observacaoAberta, setObservacaoAberta] = useState(false);
  const [tagsAbertas, setTagsAbertas] = useState(false);
  const [tagsItem, setTagsItem] = useState<string[]>([]);
  const [filtroTag, setFiltroTag] = useState<string | null>(null);
  const [buscaAberta, setBuscaAberta] = useState(false);
  const [buscaTexto, setBuscaTexto] = useState("");
  const campoBusca = useRef<HTMLInputElement>(null);
  const mostrarObservacao = observacaoAberta || observacaoItem.trim() !== "";
  const mostrarTags = tagsAbertas || tagsItem.length > 0;
  const tagsDisponiveis = useMemo(() => tagsDaLista(dados.itens), [dados.itens]);
  const termoBusca = chaveBusca(buscaTexto);
  const itensVisiveis = useMemo(() => {
    const lista = dados.itens.filter((item) => {
      if (filtroTag && !(item.tags ?? []).some((tag) => mesmaTag(tag, filtroTag))) return false;
      return itemCombinaBusca(item, termoBusca, idioma);
    });
    return [...lista].sort((a, b) => pesoItem(a) - pesoItem(b));
  }, [dados.itens, filtroTag, termoBusca, idioma]);

  useEffect(() => {
    if (filtroTag && !tagsDisponiveis.some((tag) => mesmaTag(tag, filtroTag))) {
      setFiltroTag(null);
    }
  }, [filtroTag, tagsDisponiveis]);

  useEffect(() => {
    if (buscaAberta) campoBusca.current?.focus();
  }, [buscaAberta]);

  function alternarBusca() {
    setBuscaAberta((aberta) => {
      if (aberta) {
        setBuscaTexto("");
        return false;
      }
      return true;
    });
  }

  const calculoAntesDaLista = dados.itens.length === 0;
  const blocoChurrasco = dados.areas.churrasco ? (
    <BlocoChurrasco
      plano={dados.churrasco}
      organizador={podeOrganizar}
      listaVazia={dados.itens.length === 0}
      onSalvar={onSalvarChurrasco}
      onLevarParaLista={onLevarChurrascoParaLista}
      onVerItensChurrasco={() => {
        setFiltroTag(dados.churrasco.itensMarcados > 0 ? TAG_CHURRASCO : null);
        document.getElementById("lista-compras")?.scrollIntoView({ block: "start" });
      }}
    />
  ) : null;

  return (
    <>
      <section className="cartao bloco" id="compras">
        <div className="secao-cabeca">
          <h2 className="titulo-secao">
            <TituloComIcone icone="compras">{textos.compras}</TituloComIcone>
          </h2>
          {podeOrganizar ? (
            <button
              className="botao-mini botao-assumir botao-abre-gaveta"
              type="button"
              aria-expanded={adicionandoItem}
              aria-controls="form-item-compra"
              onClick={() => setAdicionandoItem(true)}
            >
              <TextoComIcone icone="adicionar">{textos.adicionarItem}</TextoComIcone>
            </button>
          ) : null}
        </div>
        {podeOrganizar ? (
          <GavetaFormulario
            aberto={adicionandoItem}
            tituloId="titulo-form-item"
            titulo={textos.adicionarItem}
            icone="compras"
            onFechar={() => setAdicionandoItem(false)}
          >
            <form
              id="form-item-compra"
              className="mini-form form-item"
              onSubmit={async (evento) => {
                evento.preventDefault();
                setAdicionandoOcupado(true);
                try {
                  const ok = Boolean(
                    await enviar(`/api/eventos/${eventoId}/itens`, "POST", {
                      nome: nomeItem,
                      quantidade: quantidadeItem,
                      preco: precoItem.trim() === "" ? null : dinheiroDaMascara(precoItem),
                      observacao: observacaoItem,
                      tags: tagsItem,
                    }),
                  );
                  if (ok) {
                    onNomeItem("");
                    onQuantidadeItem("");
                    onPrecoItem("");
                    onObservacaoItem("");
                    setObservacaoAberta(false);
                    setTagsItem([]);
                    setTagsAbertas(false);
                    setAdicionandoItem(false);
                    setAviso(textos.itemAdicionado);
                  }
                } finally {
                  setAdicionandoOcupado(false);
                }
              }}
            >
              <div className="campo">
                <label htmlFor="nome-item">{textos.nomeItem}</label>
                <input
                  id="nome-item"
                  type="text"
                  value={nomeItem}
                  onChange={(evento) => onNomeItem(evento.target.value)}
                  required
                  maxLength={80}
                  placeholder={textos.placeholderGelo}
                  autoFocus
                />
              </div>
              <div className="form-item-principal">
                <div className="campo">
                  <label htmlFor="quantidade-item">{textos.quantidade}</label>
                  <input
                    id="quantidade-item"
                    type="text"
                    value={quantidadeItem}
                    onChange={(evento) => onQuantidadeItem(evento.target.value)}
                    maxLength={40}
                    placeholder={textos.placeholderQuantidade}
                  />
                </div>
                <div className="campo">
                  <label htmlFor="preco-item">{textos.precoUnidade}</label>
                  <input
                    id="preco-item"
                    type="text"
                    inputMode="decimal"
                    value={precoItem}
                    onChange={(evento) => onPrecoItem(mascaraDinheiro(evento.target.value))}
                    placeholder="0,00"
                  />
                </div>
              </div>
              <p className="ajuda">{textos.ajudaPreco}</p>
              {mostrarObservacao ? (
                <div className="campo">
                  <label htmlFor="observacao-item">{textos.observacao}</label>
                  <input
                    id="observacao-item"
                    type="text"
                    value={observacaoItem}
                    onChange={(evento) => onObservacaoItem(evento.target.value)}
                    maxLength={140}
                    placeholder={textos.placeholderObsItem}
                    autoFocus={observacaoAberta}
                  />
                </div>
              ) : (
                <button
                  className="form-item-observacao"
                  type="button"
                  onClick={() => setObservacaoAberta(true)}
                >
                  {textos.adicionarObservacao}
                </button>
              )}
              {mostrarTags ? (
                <CamposTags
                  id="tags-item"
                  tags={tagsItem}
                  sugestoes={tagsDisponiveis}
                  onTags={setTagsItem}
                />
              ) : (
                <button
                  className="form-item-observacao"
                  type="button"
                  onClick={() => setTagsAbertas(true)}
                >
                  {textos.adicionarTag}
                </button>
              )}
              <button className="botao botao-secundario" type="submit" disabled={adicionandoOcupado}>
                <TextoComIcone icone="adicionar">{adicionandoOcupado ? textos.adicionando : textos.adicionarItem}</TextoComIcone>
              </button>
            </form>
          </GavetaFormulario>
        ) : null}

        {calculoAntesDaLista ? blocoChurrasco : null}

        {dados.itens.length === 0 ? (
          dados.churrasco.pessoas > 0 ? null : <p className="vazio">{textos.semItensCompra}</p>
        ) : (
          <>
            <ResumoLista
              total={dados.itens.length}
              totalUm={textos.item}
              totalVarios={textos.itens}
              pendentes={dados.itens.filter((item) => !item.compraFeita && item.compradores.length === 0).length}
              pendenteTexto={textos.semComprador}
              feitas={dados.itens.filter((item) => item.compraFeita).length}
              feitaUm={textos.feitaUm}
              feitaVarios={textos.feitas}
            />
            <div id="lista-compras">
              <div className={`compras-busca${buscaAberta ? " aberta" : ""}`}>
                <button
                  className="compras-busca-abrir"
                  type="button"
                  aria-expanded={buscaAberta}
                  aria-controls="busca-compras"
                  aria-label={textos.pesquisarCompras}
                  onClick={alternarBusca}
                >
                  <IconeClay nome="pesquisa" tamanho="sm" />
                </button>
                <div className="compras-busca-campo" aria-hidden={!buscaAberta}>
                  <div>
                    <label className="sr-only" htmlFor="busca-compras">
                      {textos.pesquisarCompras}
                    </label>
                    <input
                      ref={campoBusca}
                      id="busca-compras"
                      type="search"
                      value={buscaTexto}
                      tabIndex={buscaAberta ? 0 : -1}
                      placeholder={textos.placeholderPesquisaCompras}
                      onChange={(evento) => setBuscaTexto(evento.target.value)}
                      onKeyDown={(evento) => {
                        if (evento.key === "Escape") {
                          evento.preventDefault();
                          alternarBusca();
                        }
                      }}
                    />
                  </div>
                </div>
              </div>
              <FiltroTags tags={tagsDisponiveis} ativa={filtroTag} onAtiva={setFiltroTag} />
            </div>
            {itensVisiveis.length === 0 ? (
              <p className="vazio">{termoBusca ? textos.semBuscaCompra : textos.semEssaTag}</p>
            ) : (
            <div className="pilha">
              {itensVisiveis.map((item, indice, lista) => (
                <CartaoItem
                  key={item.id}
                  item={{ ...item, tags: item.tags ?? [] }}
                  eu={dados.eu}
                  organizador={podeOrganizar}
                  encerrado={!eventoAberto}
                  participantes={dados.participantes}
                  escolha={escolha}
                  setEscolha={onEscolha}
                  menuAberto={menuAberto === `item-${item.id}`}
                  setMenuAberto={(aberto) => onMenuAberto(aberto ? `item-${item.id}` : null)}
                  acima={indice === lista.length - 1}
                  enviando={enviando}
                  sugestoesTags={tagsDisponiveis}
                  onPapel={async (ativo, participanteId) => {
                    const ok = Boolean(
                      await enviar(
                        `/api/eventos/${eventoId}/itens/${item.id}/papel`,
                        ativo ? "POST" : "DELETE",
                        participanteId ? { participanteId } : {},
                      ),
                    );
                    if (ok) {
                      onEscolha(null);
                      const pessoa = participanteId
                        ? dados.participantes.find((atual) => atual.id === participanteId)
                        : null;
                      if (!ativo && participanteId) {
                        setAviso(pessoa ? textos.saiuDe(pessoa.nome, item.nome) : textos.responsavelRemovido);
                      } else if (!ativo) {
                        setAviso(textos.naoCompraMais(item.nome));
                      } else if (pessoa) {
                        setAviso(textos.vaiComprar(pessoa.nome, item.nome));
                      } else {
                        setAviso(textos.voceCompra(item.nome));
                      }
                    }
                  }}
                  onFeito={async (feito) => {
                    const ok = Boolean(await enviar(`/api/eventos/${eventoId}/itens/${item.id}/feito`, "POST", { feito }));
                    if (ok) {
                      setAviso(feito ? textos.compraFeitaDe(item.nome) : textos.compraReaberta(item.nome));
                    }
                  }}
                  onSalvar={async (nome, quantidade, observacao, tags, preco) => {
                    const ok = Boolean(
                      await enviar(`/api/eventos/${eventoId}/itens/${item.id}`, "PATCH", {
                        nome,
                        quantidade,
                        observacao,
                        tags,
                        preco,
                      }),
                    );
                    if (ok) setAviso(textos.itemAtualizado);
                    return ok;
                  }}
                  onRemover={async () => {
                    const ok = Boolean(await enviar(`/api/eventos/${eventoId}/itens/${item.id}`, "DELETE"));
                    if (ok) setAviso(textos.itemRemovido);
                  }}
                />
              ))}
            </div>
            )}
          </>
        )}
        {calculoAntesDaLista ? null : blocoChurrasco}
      </section>
      <BlocoNotasCompra
        eventoId={eventoId}
        notas={dados.notas ?? []}
        eu={dados.eu}
        organizador={podeOrganizar}
        somenteLeitura={!eventoAberto}
        enviando={enviando}
        onGuardar={async (nomeNota, fotoNota) => {
          const corpo = new FormData();
          corpo.set("nome", nomeNota);
          corpo.set("foto", fotoNota, "nota.jpg");
          const ok = Boolean(await enviarFormulario(`/api/eventos/${eventoId}/notas`, corpo));
          if (ok) setAviso(textos.notaGuardada);
          return ok;
        }}
        onRemover={async (notaId) => {
          const ok = Boolean(await enviar(`/api/eventos/${eventoId}/notas/${notaId}`, "DELETE"));
          if (ok) setAviso(textos.notaTirada);
        }}
      />
    </>
  );
}
