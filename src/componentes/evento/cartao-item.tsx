"use client";

import { useEffect, useState } from "react";
import { AvatarClay } from "@/componentes/avatar-clay";
import { EscolhaPessoas } from "@/componentes/evento/escolha-pessoas";
import { MenuMais } from "@/componentes/evento/menu-mais";
import { TextoComIcone } from "@/componentes/icone-clay";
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
  enviando,
  onPapel,
  onFeito,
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
  onSalvar: (nome: string, quantidade: string, observacao: string) => Promise<boolean>;
  onRemover: () => Promise<void>;
}) {
  const euCompro = item.compradores.some((pessoa) => pessoa.id === eu.id);
  const [removendo, setRemovendo] = useState(false);
  const [editando, setEditando] = useState(false);
  const [nome, setNome] = useState(item.nome);
  const [quantidade, setQuantidade] = useState(item.quantidade ?? "");
  const [observacao, setObservacao] = useState(item.observacao ?? "");
  const escolhaCompra = `comprar-${item.id}`;

  useEffect(() => {
    if (editando) return;
    setNome(item.nome);
    setQuantidade(item.quantidade ?? "");
    setObservacao(item.observacao === "Sugerido pelo cálculo do churrasco" ? "" : (item.observacao ?? ""));
  }, [editando, item.nome, item.quantidade, item.observacao]);

  if (editando) {
    return (
      <article className="item item-compra">
        <form
          className="item-edicao"
          onSubmit={async (evento) => {
            evento.preventDefault();
            const ok = await onSalvar(nome, quantidade, observacao);
            if (ok) setEditando(false);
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
            <label htmlFor={`editar-observacao-${item.id}`}>Observação</label>
            <input
              id={`editar-observacao-${item.id}`}
              type="text"
              value={observacao}
              onChange={(evento) => setObservacao(evento.target.value)}
              maxLength={140}
            />
          </div>
          <div className="acoes">
            <button className="botao botao-secundario" type="submit" disabled={enviando}>
              <TextoComIcone icone="salvar">{enviando ? "Salvando…" : "Salvar item"}</TextoComIcone>
            </button>
            <button
              className="botao botao-secundario"
              type="button"
              onClick={() => {
                setEditando(false);
                setNome(item.nome);
                setQuantidade(item.quantidade ?? "");
                setObservacao(item.observacao === "Sugerido pelo cálculo do churrasco" ? "" : (item.observacao ?? ""));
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
          <div className="item-linha-nome">
            <h3>{item.nome}</h3>
            {item.quantidade ? <p className="item-qtd">{item.quantidade}</p> : null}
          </div>
          {item.observacao && item.observacao !== "Sugerido pelo cálculo do churrasco" ? (
            <p className="item-nota">{item.observacao}</p>
          ) : null}
          {item.compraFeita || item.compradores.length === 0 ? (
            item.compraFeita ? (
              <p className="item-estado">Compra feita</p>
            ) : (
              <p className="pendente">Falta alguém comprar</p>
            )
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
                setObservacao(item.observacao === "Sugerido pelo cálculo do churrasco" ? "" : (item.observacao ?? ""));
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
              disabled={enviando}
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
      {item.compradores.length > 0 ? (
        <ul className="nomes">
          {item.compradores.map((pessoa) => (
            <li key={pessoa.id} className={pessoa.id === eu.id ? "eu" : undefined}>
              <span className="pessoa-identidade">
                <AvatarClay id={pessoa.id} nome={pessoa.nome} tamanho="sm" />
                {pessoa.id === eu.id ? `Você · ${pessoa.nome}` : pessoa.nome}
              </span>
              {organizador && !item.compraFeita ? (
                <button
                  className="botao-mini"
                  type="button"
                  onClick={() => void onPapel(false, pessoa.id)}
                  disabled={enviando}
                  aria-label={`Tirar ${pessoa.nome} da compra de ${item.nome}`}
                >
                  Tirar
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
      {!encerrado && (!item.compraFeita || organizador || euCompro) ? (
        <div className="linha-acoes item-acoes-compactas">
          {item.compraFeita ? null : (
            <button
              className={`botao-mini${euCompro ? " botao-mini-quiet" : " botao-assumir"}`}
              type="button"
              onClick={() => void onPapel(!euCompro)}
              disabled={enviando}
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
              onClick={() => void onFeito(!item.compraFeita)}
              disabled={enviando}
            >
              <TextoComIcone icone={item.compraFeita ? "reabrir" : "feito"}>
                {item.compraFeita ? "Reabrir" : "Marcar feito"}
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
            enviando={enviando}
            onEscolher={(participanteId) => onPapel(true, participanteId)}
          />
          <button className="botao-mini" type="button" onClick={() => setEscolha(null)}>
            <TextoComIcone icone="fechar">Fechar</TextoComIcone>
          </button>
        </div>
      ) : null}

      {removendo ? (
        <div className="item-confirma">
          <p className="ajuda">Esse item sai da lista de compras.</p>
          <div className="linha-acoes">
            <button className="botao-mini perigo" type="button" disabled={enviando} onClick={() => void onRemover()}>
              <TextoComIcone icone="remover">{enviando ? "Removendo…" : "Remover item"}</TextoComIcone>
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
