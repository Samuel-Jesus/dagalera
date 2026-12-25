"use client";

import { useEffect, useMemo, useState } from "react";
import { BlocoChurrasco } from "@/componentes/bloco-churrasco";
import { BlocoNotasCompra } from "@/componentes/bloco-notas-compra";
import type { EnviarAcao, EnviarFormulario } from "@/componentes/evento/acoes";
import { CartaoItem } from "@/componentes/evento/cartao-item";
import { CamposTags, FiltroTags } from "@/componentes/evento/tags-item";
import { ResumoLista } from "@/componentes/evento/resumo-lista";
import { pesoItem } from "@/componentes/evento/telas";
import { TextoComIcone, TituloComIcone } from "@/componentes/icone-clay";
import type { PrecosChurrasco } from "@/lib/churrasco";
import { dinheiroDaMascara, mascaraDinheiro } from "@/lib/dinheiro";
import { mesmaTag, TAG_CHURRASCO, tagsDaLista } from "@/lib/tags-item";
import type { EventoAberto } from "@/lib/tipos";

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
  onSalvarChurrasco: (pessoas: number, bebemCerveja: number, precos: PrecosChurrasco) => Promise<boolean>;
  onLevarChurrascoParaLista: () => Promise<boolean>;
}) {
  const [adicionandoItem, setAdicionandoItem] = useState(false);
  const [adicionandoOcupado, setAdicionandoOcupado] = useState(false);
  const [observacaoAberta, setObservacaoAberta] = useState(false);
  const [tagsAbertas, setTagsAbertas] = useState(false);
  const [tagsItem, setTagsItem] = useState<string[]>([]);
  const [filtroTag, setFiltroTag] = useState<string | null>(null);
  const mostrarObservacao = observacaoAberta || observacaoItem.trim() !== "";
  const mostrarTags = tagsAbertas || tagsItem.length > 0;
  const tagsDisponiveis = useMemo(() => tagsDaLista(dados.itens), [dados.itens]);
  const itensVisiveis = useMemo(() => {
    const lista = filtroTag
      ? dados.itens.filter((item) => (item.tags ?? []).some((tag) => mesmaTag(tag, filtroTag)))
      : dados.itens;
    return [...lista].sort((a, b) => pesoItem(a) - pesoItem(b));
  }, [dados.itens, filtroTag]);

  useEffect(() => {
    if (filtroTag && !tagsDisponiveis.some((tag) => mesmaTag(tag, filtroTag))) {
      setFiltroTag(null);
    }
  }, [filtroTag, tagsDisponiveis]);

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
            <TituloComIcone icone="compras">Compras</TituloComIcone>
          </h2>
          {podeOrganizar ? (
            <button
              className="botao-mini botao-assumir"
              type="button"
              aria-expanded={adicionandoItem}
              aria-controls="form-item-compra"
              onClick={() => setAdicionandoItem((atual) => !atual)}
            >
              <TextoComIcone icone={adicionandoItem ? "fechar" : "adicionar"}>
                {adicionandoItem ? "Fechar" : "Adicionar item"}
              </TextoComIcone>
            </button>
          ) : null}
        </div>
        {podeOrganizar && adicionandoItem ? (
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
                  setAviso("Item adicionado.");
                }
              } finally {
                setAdicionandoOcupado(false);
              }
            }}
          >
            <div className="campo">
              <label htmlFor="nome-item">Nome do item</label>
              <input
                id="nome-item"
                type="text"
                value={nomeItem}
                onChange={(evento) => onNomeItem(evento.target.value)}
                required
                maxLength={80}
                placeholder="Gelo"
              />
            </div>
            <div className="form-item-principal">
              <div className="campo">
                <label htmlFor="quantidade-item">Quantidade</label>
                <input
                  id="quantidade-item"
                  type="text"
                  value={quantidadeItem}
                  onChange={(evento) => onQuantidadeItem(evento.target.value)}
                  maxLength={40}
                  placeholder="2 kg"
                />
              </div>
              <div className="campo">
                <label htmlFor="preco-item">Preço da unidade</label>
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
            <p className="ajuda">Com quantidade, o total da linha é preço × quantidade.</p>
            {mostrarObservacao ? (
              <div className="campo">
                <label htmlFor="observacao-item">Observação</label>
                <input
                  id="observacao-item"
                  type="text"
                  value={observacaoItem}
                  onChange={(evento) => onObservacaoItem(evento.target.value)}
                  maxLength={140}
                  placeholder="Marca, sabor ou recado"
                  autoFocus={observacaoAberta}
                />
              </div>
            ) : (
              <button
                className="form-item-observacao"
                type="button"
                onClick={() => setObservacaoAberta(true)}
              >
                  Adicionar observação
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
                Adicionar tag
              </button>
            )}
            <button className="botao botao-secundario" type="submit" disabled={adicionandoOcupado}>
              <TextoComIcone icone="adicionar">{adicionandoOcupado ? "Adicionando…" : "Adicionar item"}</TextoComIcone>
            </button>
          </form>
        ) : null}

        {calculoAntesDaLista ? blocoChurrasco : null}

        {dados.itens.length === 0 ? (
          dados.churrasco.pessoas > 0 ? null : <p className="vazio">Nenhum item de compra ainda.</p>
        ) : (
          <>
            <ResumoLista
              total={dados.itens.length}
              totalUm="item"
              totalVarios="itens"
              pendentes={dados.itens.filter((item) => !item.compraFeita && item.compradores.length === 0).length}
              pendenteTexto="sem comprador"
            />
            <div id="lista-compras">
              <FiltroTags tags={tagsDisponiveis} ativa={filtroTag} onAtiva={setFiltroTag} />
            </div>
            {itensVisiveis.length === 0 ? (
              <p className="vazio">Nenhum item com essa tag.</p>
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
                        setAviso(pessoa ? `${pessoa.nome} saiu de ${item.nome}.` : "Responsável removido.");
                      } else if (!ativo) {
                        setAviso(`Você não vai mais comprar ${item.nome}.`);
                      } else if (pessoa) {
                        setAviso(`${pessoa.nome} vai comprar ${item.nome}.`);
                      } else {
                        setAviso(`Você vai comprar ${item.nome}.`);
                      }
                    }
                  }}
                  onFeito={async (feito) => {
                    const ok = Boolean(await enviar(`/api/eventos/${eventoId}/itens/${item.id}/feito`, "POST", { feito }));
                    if (ok) {
                      setAviso(feito ? `Compra de ${item.nome} marcada como feita.` : `Compra de ${item.nome} reaberta.`);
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
                    if (ok) setAviso("Item atualizado.");
                    return ok;
                  }}
                  onRemover={async () => {
                    const ok = Boolean(await enviar(`/api/eventos/${eventoId}/itens/${item.id}`, "DELETE"));
                    if (ok) setAviso("Item removido.");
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
          if (ok) setAviso("Nota guardada.");
          return ok;
        }}
        onRemover={async (notaId) => {
          const ok = Boolean(await enviar(`/api/eventos/${eventoId}/notas/${notaId}`, "DELETE"));
          if (ok) setAviso("Nota tirada.");
        }}
      />
    </>
  );
}
