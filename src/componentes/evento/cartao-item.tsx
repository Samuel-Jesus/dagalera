"use client";

import { useEffect, useState } from "react";
import { AvatarClay } from "@/componentes/avatar-clay";
import { EscolhaPessoas } from "@/componentes/evento/escolha-pessoas";
import { GavetaFormulario } from "@/componentes/evento/gaveta-formulario";
import { MenuMais } from "@/componentes/evento/menu-mais";
import { CamposTags, ChipsTags } from "@/componentes/evento/tags-item";
import { IconeClay, TextoComIcone } from "@/componentes/icone-clay";
import { useIdioma } from "@/componentes/provedor-idioma";
import { formatarDinheiro, totalDoItem } from "@/lib/churrasco";
import { dinheiroDaMascara, mascaraDinheiro } from "@/lib/dinheiro";
import { mesmaTag, TAG_CHURRASCO } from "@/lib/tags-item";
import { nomeCalculoExibido, textoQuantidadeCalculo } from "@/lib/textos";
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
  const { idioma, textos } = useIdioma();
  const euCompro = item.compradores.some((pessoa) => pessoa.id === eu.id);
  const [ocupado, setOcupado] = useState(false);
  const [removendo, setRemovendo] = useState(false);
  const [editando, setEditando] = useState(false);
  const obsOculta = item.observacao === textos.sugeridoCalculo || item.observacao === "Sugerido pelo cálculo do churrasco";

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
    setObservacao(obsOculta ? "" : (item.observacao ?? ""));
    setTags(item.tags ?? []);
  }, [editando, item.nome, item.quantidade, item.preco, item.observacao, item.tags, obsOculta]);

  const nomeExibido = nomeCalculoExibido(item.nome, idioma);
  const quantidadeExibida = item.quantidade ? textoQuantidadeCalculo(item.quantidade, idioma) : "";
  const semPrecoChurrasco =
    item.preco == null && (item.tags ?? []).some((tag) => mesmaTag(tag, TAG_CHURRASCO));
  const estadoItem = item.compraFeita ? " item-feito" : item.compradores.length === 0 ? " item-falta" : " item-pego";
  const podeAssumir = !encerrado && !item.compraFeita;

  function fecharEdicao() {
    setEditando(false);
    setNome(item.nome);
    setQuantidade(item.quantidade ?? "");
    setPrecoTexto(item.preco == null ? "" : mascaraDinheiro(item.preco));
    setObservacao(obsOculta ? "" : (item.observacao ?? ""));
    setTags(item.tags ?? []);
  }

  return (
    <>
    <article className={`item item-compra${estadoItem}${menuAberto ? " menu-aberto" : ""}`}>
      <div className="item-cabeca">
        <div className="item-titulo">
          <h3>{nomeExibido}</h3>
          {quantidadeExibida ? <p className="item-qtd">{quantidadeExibida}</p> : null}
          {item.preco != null ? (
            <p className="item-preco">
              {formatarDinheiro(item.preco)}
              {item.quantidade ? ` · ${formatarDinheiro(totalDoItem(item.preco, item.quantidade))}` : ""}
            </p>
          ) : semPrecoChurrasco ? (
            <p className="item-sem-preco">{textos.semPreco}</p>
          ) : null}
          {Boolean(item.compraFeita) ? (
            <p className="item-estado">
              <IconeClay nome="feito" tamanho="sm" />
              {textos.compraFeita}
            </p>
          ) : item.compradores.length === 0 ? (
            podeAssumir ? (
              <span className="sr-only">{textos.quemVai}</span>
            ) : (
              <p className="pendente">
                <IconeClay nome="aviso" tamanho="sm" />
                {textos.quemVai}
              </p>
            )
          ) : null}
          {item.compradores.map((pessoa) => (
            <span key={pessoa.id} className={`item-quem${pessoa.id === eu.id ? " eu" : ""}`}>
              <AvatarClay id={pessoa.id} nome={pessoa.nome} tamanho="sm" />
              <span>{pessoa.id === eu.id ? textos.voceNome(pessoa.nome) : pessoa.nome}</span>
              {organizador && !item.compraFeita ? (
                <button
                  className="item-quem-tirar"
                  type="button"
                  onClick={() => void correr(() => onPapel(false, pessoa.id))}
                  disabled={ocupado}
                  aria-label={textos.tirarDaCompra(pessoa.nome, item.nome)}
                >
                  {textos.tirar}
                </button>
              ) : null}
            </span>
          ))}
          <ChipsTags tags={item.tags ?? []} />
          {item.observacao && !obsOculta ? <p className="item-nota">{item.observacao}</p> : null}
        </div>
        {organizador ? (
          <MenuMais
            aberto={menuAberto}
            acima={acima}
            rotulo={textos.opcoesDe(item.nome)}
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
                setObservacao(obsOculta ? "" : (item.observacao ?? ""));
                setTags(item.tags ?? []);
                setEditando(true);
              }}
            >
              <TextoComIcone icone="editar">{textos.editarItem}</TextoComIcone>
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
                <TextoComIcone icone="cadastrar">{textos.colocarAlguemComprar}</TextoComIcone>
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
              <TextoComIcone icone="remover">{textos.removerItem}</TextoComIcone>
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
              aria-label={`${euCompro ? textos.naoVouComprar : textos.euCompro} ${item.nome}`}
            >
              <TextoComIcone icone={euCompro ? "sair" : "compras"}>
                {euCompro ? textos.naoVouComprar : textos.euCompro}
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
                {item.compraFeita ? textos.reabrir : textos.feito}
              </TextoComIcone>
            </button>
          ) : null}
        </div>
      ) : null}

      {escolha === escolhaCompra && !item.compraFeita ? (
        <div className="item-escolha">
          <p className="ajuda">{textos.toqueQuemCompra}</p>
          <EscolhaPessoas
            participantes={participantes}
            ocupados={item.compradores}
            enviando={ocupado}
            onEscolher={(participanteId) => correr(() => onPapel(true, participanteId))}
          />
          <button className="botao-mini escolha-fechar" type="button" onClick={() => setEscolha(null)}>
            <TextoComIcone icone="fechar">{textos.fechar}</TextoComIcone>
          </button>
        </div>
      ) : null}

      {removendo ? (
        <div className="item-confirma">
          <p className="ajuda">{textos.itemSai}</p>
          <div className="linha-acoes">
            <button className="botao-mini perigo" type="button" disabled={ocupado} onClick={() => void correr(() => onRemover())}>
              <TextoComIcone icone="remover">{ocupado ? textos.removendo : textos.removerItem}</TextoComIcone>
            </button>
            <button className="botao-mini" type="button" onClick={() => setRemovendo(false)}>
              {textos.manterItem}
            </button>
          </div>
        </div>
      ) : null}
    </article>
    <GavetaFormulario
      aberto={editando}
      tituloId={`titulo-editar-item-${item.id}`}
      titulo={textos.editarItem}
      icone="editar"
      onFechar={fecharEdicao}
    >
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
          <label htmlFor={`editar-nome-${item.id}`}>{textos.nomeItem}</label>
          <input
            id={`editar-nome-${item.id}`}
            type="text"
            value={nome}
            onChange={(evento) => setNome(evento.target.value)}
            required
            maxLength={80}
            autoFocus
          />
        </div>
        <div className="form-item-principal">
          <div className="campo">
            <label htmlFor={`editar-quantidade-${item.id}`}>{textos.quantidade}</label>
            <input
              id={`editar-quantidade-${item.id}`}
              type="text"
              value={quantidade}
              onChange={(evento) => setQuantidade(evento.target.value)}
              maxLength={40}
            />
          </div>
          <div className="campo">
            <label htmlFor={`editar-preco-${item.id}`}>{textos.precoUnidade}</label>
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
          <label htmlFor={`editar-observacao-${item.id}`}>{textos.observacao}</label>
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
            <TextoComIcone icone="salvar">{ocupado ? textos.salvando : textos.salvarItem}</TextoComIcone>
          </button>
          <button className="botao botao-cancelar" type="button" onClick={fecharEdicao}>
            {textos.cancelar}
          </button>
        </div>
      </form>
    </GavetaFormulario>
    </>
  );
}
