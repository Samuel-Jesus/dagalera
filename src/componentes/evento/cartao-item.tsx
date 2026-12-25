"use client";

import { useEffect, useState } from "react";
import { AvatarClay } from "@/componentes/avatar-clay";
import { EscolhaPessoas } from "@/componentes/evento/escolha-pessoas";
import { MenuMais } from "@/componentes/evento/menu-mais";
import { CamposTags, ChipsTags } from "@/componentes/evento/tags-item";
import { IconeClay, TextoComIcone } from "@/componentes/icone-clay";
import { formatarDinheiro, totalDoItem } from "@/lib/churrasco";
import { dinheiroDaMascara, mascaraDinheiro } from "@/lib/dinheiro";
import { mesmaTag, TAG_CHURRASCO } from "@/lib/tags-item";
import type { ItemPublico, PessoaPublica } from "@/lib/tipos";

export function CartaoItem({
  item,
  eu,
  organizador,
  encerrado,
  participantes,
  escolha,
  setEscolha,
  menuAberto,
  setMenuAberto,
  acima,
  onPapel,
  onFeito,
  sugestoesTags,
  onSalvar,
  onRemover,
}: {
  item: ItemPublico;
  eu: PessoaPublica;
  organizador: boolean;
  encerrado: boolean;
  participantes: PessoaPublica[];
  escolha: string | null;
  setEscolha: (valor: string | null) => void;
  menuAberto: boolean;
  setMenuAberto: (aberto: boolean) => void;
  acima: boolean;
  enviando: boolean;
  onPapel: (ativo: boolean, participanteId?: string) => Promise<void>;
  onFeito: (feito: boolean) => Promise<void>;
  sugestoesTags: string[];
  onSalvar: (
    nome: string,
    quantidade: string,
    observacao: string,
    tags: string[],
    preco: number | null,
  ) => Promise<boolean>;
  onRemover: () => Promise<void>;
}) {
  const euCompro = item.compradores.some((pessoa) => pessoa.id === eu.id);
  const [ocupado, setOcupado] = useState(false);
  const [removendo, setRemovendo] = useState(false);
  const [editando, setEditando] = useState(false);

  async function correr(acao: () => Promise<void>) {
    if (ocupado) return;
    setOcupado(true);
    try {
      await acao();
    } finally {
      setOcupado(false);
    }
  }
  const [nome, setNome] = useState(item.nome);
  const [quantidade, setQuantidade] = useState(item.quantidade ?? "");
  const [precoTexto, setPrecoTexto] = useState(item.preco == null ? "" : mascaraDinheiro(item.preco));
  const [observacao, setObservacao] = useState(item.observacao ?? "");
  const [tags, setTags] = useState(item.tags ?? []);
  const escolhaCompra = `comprar-${item.id}`;

  useEffect(() => {
    if (editando) return;
    setNome(item.nome);
    setQuantidade(item.quantidade ?? "");
    setPrecoTexto(item.preco == null ? "" : mascaraDinheiro(item.preco));
    setObservacao(item.observacao === "Sugerido pelo cálculo do churrasco" ? "" : (item.observacao ?? ""));
    setTags(item.tags ?? []);
  }, [editando, item.nome, item.quantidade, item.preco, item.observacao, item.tags]);

  if (editando) {
    return (
      <article className="item item-compra">
        <form
          className="item-edicao"
          onSubmit={(evento) => {
            evento.preventDefault();
            void correr(async () => {
              const ok = await onSalvar(
                nome,
                quantidade,
                observacao,
                tags,
                precoTexto.trim() === "" ? null : dinheiroDaMascara(precoTexto),
              );
              if (ok) setEditando(false);
            });
          }}
        >
          <div className="campo">
            <label htmlFor={`editar-nome-${item.id}`}>Nome do item</label>
            <input
              id={`editar-nome-${item.id}`}
              type="text"
              value={nome}
              onChange={(evento) => setNome(evento.target.value)}
              required
              maxLength={80}
            />
          </div>
          <div className="form-item-principal">
            <div className="campo">
              <label htmlFor={`editar-quantidade-${item.id}`}>Quantidade</label>
              <input
                id={`editar-quantidade-${item.id}`}
                type="text"
                value={quantidade}
                onChange={(evento) => setQuantidade(evento.target.value)}
                maxLength={40}
              />
            </div>
            <div className="campo">
              <label htmlFor={`editar-preco-${item.id}`}>Preço da unidade</label>
              <input
                id={`editar-preco-${item.id}`}
                type="text"
                inputMode="decimal"
                value={precoTexto}
                onChange={(evento) => setPrecoTexto(mascaraDinheiro(evento.target.value))}
                placeholder="0,00"
              />
            </div>
          </div>
          <div className="campo">
            <label htmlFor={`editar-observacao-${item.id}`}>Observação</label>
            <input
              id={`editar-observacao-${item.id}`}
              type="text"
              value={observacao}
              onChange={(evento) => setObservacao(evento.target.value)}
              maxLength={140}
            />
          </div>
          <CamposTags id={`editar-tags-${item.id}`} tags={tags} sugestoes={sugestoesTags} onTags={setTags} />
          <div className="acoes">
            <button className="botao botao-secundario" type="submit" disabled={ocupado}>
              <TextoComIcone icone="salvar">{ocupado ? "Salvando…" : "Salvar item"}</TextoComIcone>
            </button>
            <button
              className="botao botao-secundario"
              type="button"
              onClick={() => {
                setEditando(false);
                setNome(item.nome);
                setQuantidade(item.quantidade ?? "");
                setPrecoTexto(item.preco == null ? "" : mascaraDinheiro(item.preco));
                setObservacao(item.observacao === "Sugerido pelo cálculo do churrasco" ? "" : (item.observacao ?? ""));
                setTags(item.tags ?? []);
              }}
            >
              Cancelar
            </button>
          </div>
        </form>
      </article>
    );
  }

  return (
    <article className={`item item-compra${item.compraFeita ? " item-feito" : ""}${menuAberto ? " menu-aberto" : ""}`}>
      <div className="item-cabeca">
        <div className="item-titulo">
          <h3>{item.nome}</h3>
          {item.quantidade ? <p className="item-qtd">{item.quantidade}</p> : null}
          {item.preco != null ? (
            <p className="item-preco">
              {formatarDinheiro(item.preco)}
              {item.quantidade ? ` · ${formatarDinheiro(totalDoItem(item.preco, item.quantidade))}` : ""}
            </p>
          ) : (item.tags ?? []).some((tag) => mesmaTag(tag, TAG_CHURRASCO)) ? (
            <p className="item-sem-preco">Sem preço</p>
          ) : null}
          {item.compraFeita ? (
            <p className="item-estado">
              <IconeClay nome="feito" tamanho="sm" />
              Compra feita
            </p>
          ) : item.compradores.length === 0 ? (
            <p className="pendente">
              <IconeClay nome="aviso" tamanho="sm" />
              Quem vai?
            </p>
          ) : null}
          {item.compradores.map((pessoa) => (
            <span key={pessoa.id} className={`item-quem${pessoa.id === eu.id ? " eu" : ""}`}>
              <AvatarClay id={pessoa.id} nome={pessoa.nome} tamanho="sm" />
              <span>{pessoa.id === eu.id ? `Você · ${pessoa.nome}` : pessoa.nome}</span>
              {organizador && !item.compraFeita ? (
                <button
                  className="item-quem-tirar"
                  type="button"
                  onClick={() => void correr(() => onPapel(false, pessoa.id))}
                  disabled={ocupado}
                  aria-label={`Tirar ${pessoa.nome} da compra de ${item.nome}`}
                >
                  Tirar
                </button>
              ) : null}
            </span>
          ))}
          <ChipsTags tags={item.tags ?? []} />
          {item.observacao && item.observacao !== "Sugerido pelo cálculo do churrasco" ? (
            <p className="item-nota">{item.observacao}</p>
          ) : null}
        </div>
        {organizador ? (
          <MenuMais
            aberto={menuAberto}
            acima={acima}
            rotulo={`Opções de ${item.nome}`}
            onToggle={() => setMenuAberto(!menuAberto)}
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuAberto(false);
                setEscolha(null);
                setRemovendo(false);
                setNome(item.nome);
                setQuantidade(item.quantidade ?? "");
                setPrecoTexto(item.preco == null ? "" : mascaraDinheiro(item.preco));
                setObservacao(item.observacao === "Sugerido pelo cálculo do churrasco" ? "" : (item.observacao ?? ""));
                setTags(item.tags ?? []);
                setEditando(true);
              }}
            >
              <TextoComIcone icone="editar">Editar item</TextoComIcone>
            </button>
            {item.compraFeita ? null : (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuAberto(false);
                  setRemovendo(false);
                  setEscolha(escolha === escolhaCompra ? null : escolhaCompra);
                }}
              >
                <TextoComIcone icone="cadastrar">Colocar alguém para comprar</TextoComIcone>
              </button>
            )}
            <button
              className="perigo"
              type="button"
              role="menuitem"
              disabled={ocupado}
              onClick={() => {
                setMenuAberto(false);
                setEscolha(null);
                setRemovendo(true);
              }}
            >
              <TextoComIcone icone="remover">Remover item</TextoComIcone>
            </button>
          </MenuMais>
        ) : null}
      </div>
      {!encerrado && (!item.compraFeita || organizador || euCompro) ? (
        <div className="linha-acoes item-acoes-compactas">
          {item.compraFeita ? null : (
            <button
              className={`botao-mini${euCompro ? " botao-mini-quiet" : " botao-assumir"}`}
              type="button"
              onClick={() => void correr(() => onPapel(!euCompro))}
              disabled={ocupado}
              aria-label={`${euCompro ? "Não vou comprar" : "Eu compro"} ${item.nome}`}
            >
              <TextoComIcone icone={euCompro ? "sair" : "compras"}>
                {euCompro ? "Não vou comprar" : "Eu compro"}
              </TextoComIcone>
            </button>
          )}
          {organizador || euCompro ? (
            <button
              className={`botao-mini ${item.compraFeita ? "botao-mini-apoio" : "botao-mini-feito"}`}
              type="button"
              onClick={() => void correr(() => onFeito(!item.compraFeita))}
              disabled={ocupado}
            >
              <TextoComIcone icone={item.compraFeita ? "reabrir" : "feito"}>
                {item.compraFeita ? "Reabrir" : "Feito"}
              </TextoComIcone>
            </button>
          ) : null}
        </div>
      ) : null}

      {escolha === escolhaCompra && !item.compraFeita ? (
        <div className="item-escolha">
          <p className="ajuda">Toque no nome de quem vai comprar.</p>
          <EscolhaPessoas
            participantes={participantes}
            ocupados={item.compradores}
            enviando={ocupado}
            onEscolher={(participanteId) => correr(() => onPapel(true, participanteId))}
          />
          <button className="botao-mini escolha-fechar" type="button" onClick={() => setEscolha(null)}>
            <TextoComIcone icone="fechar">Fechar</TextoComIcone>
          </button>
        </div>
      ) : null}

      {removendo ? (
        <div className="item-confirma">
          <p className="ajuda">Esse item sai da lista de compras.</p>
          <div className="linha-acoes">
            <button className="botao-mini perigo" type="button" disabled={ocupado} onClick={() => void correr(() => onRemover())}>
              <TextoComIcone icone="remover">{ocupado ? "Removendo…" : "Remover item"}</TextoComIcone>
            </button>
            <button className="botao-mini" type="button" onClick={() => setRemovendo(false)}>
              Manter item
            </button>
          </div>
        </div>
      ) : null}
    </article>
  );
}
