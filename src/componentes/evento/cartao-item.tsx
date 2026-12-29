"use client";

import { useEffect, useState, type MouseEvent } from "react";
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
  const [virado, setVirado] = useState(false);
  const podeVirar = item.preco != null;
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
    if (item.preco == null) setVirado(false);
  }, [item.preco]);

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
  const mostraQuemVai = item.compradores.length === 0 && !podeAssumir;
  const temApoio = item.compradores.length > 0 || (item.tags ?? []).length > 0;
  const podeSairDaCompra = euCompro && !item.compraFeita && !encerrado;
  const mostraMenu = organizador || podeSairDaCompra;

  function fecharEdicao() {
    setEditando(false);
    setNome(item.nome);
    setQuantidade(item.quantidade ?? "");
    setPrecoTexto(item.preco == null ? "" : mascaraDinheiro(item.preco));
    setObservacao(obsOculta ? "" : (item.observacao ?? ""));
    setTags(item.tags ?? []);
  }

  function virarCard() {
    if (!podeVirar || menuAberto || removendo || editando || escolha === escolhaCompra) return;
    setVirado((atual) => !atual);
  }

  function aoTocarCard(evento: MouseEvent<HTMLElement>) {
    const alvo = evento.target as HTMLElement;
    if (alvo.closest("button, a, input, label, .menu-opcoes")) return;
    virarCard();
  }

  return (
    <>
    <article
      className={`item item-compra${estadoItem}${menuAberto ? " menu-aberto" : ""}${podeVirar ? " carta-flip" : ""}${virado ? " virada" : ""}`}
      onClick={podeVirar ? aoTocarCard : undefined}
    >
      <div className={podeVirar ? "carta-flip-interno" : undefined}>
      <div
        className={podeVirar ? "carta-flip-face carta-flip-frente" : undefined}
        aria-hidden={podeVirar ? virado : undefined}
        inert={podeVirar && virado ? true : undefined}
      >
      {podeVirar ? (
        <button className="sr-only" type="button" onClick={virarCard}>
          {textos.verPrecoItem} {nomeExibido}
        </button>
      ) : null}
      <div className="item-cabeca">
        <div className="item-titulo">
          <div className="item-compra-nome">
            <h3>{nomeExibido}</h3>
            {quantidadeExibida ? <p className="item-qtd">{quantidadeExibida}</p> : null}
            {semPrecoChurrasco ? <p className="item-sem-preco">{textos.semPreco}</p> : null}
            {Boolean(item.compraFeita) ? (
              <p className="item-estado">
                <IconeClay nome="feito" tamanho="sm" />
                {textos.compraFeita}
              </p>
            ) : mostraQuemVai ? (
              <p className="pendente">
                <IconeClay nome="aviso" tamanho="sm" />
                {textos.quemVai}
              </p>
            ) : null}
          </div>
          {item.compradores.length === 0 && podeAssumir ? (
            <span className="sr-only">{textos.quemVai}</span>
          ) : null}
          {temApoio ? (
            <div className="item-compra-apoio">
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
            </div>
          ) : null}
          {item.observacao && !obsOculta ? <p className="item-nota">{item.observacao}</p> : null}
        </div>
        {mostraMenu ? (
          <MenuMais
            aberto={menuAberto}
            acima={acima}
            rotulo={textos.opcoesDe(item.nome)}
            onToggle={() => setMenuAberto(!menuAberto)}
          >
            {organizador ? (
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
            ) : null}
            {organizador && !item.compraFeita ? (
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
            ) : null}
            {podeSairDaCompra ? (
              <button
                type="button"
                role="menuitem"
                disabled={ocupado}
                onClick={() => {
                  setMenuAberto(false);
                  setEscolha(null);
                  void correr(() => onPapel(false));
                }}
              >
                <TextoComIcone icone="sair">{textos.naoVouComprar}</TextoComIcone>
              </button>
            ) : null}
            {organizador ? (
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
            ) : null}
          </MenuMais>
        ) : null}
      </div>
      {!encerrado && (!item.compraFeita || organizador || euCompro) ? (
        <div className="linha-acoes item-acoes-compactas">
          {!item.compraFeita && !euCompro ? (
            <button
              className="botao-mini botao-assumir"
              type="button"
              onClick={() => void correr(() => onPapel(true))}
              disabled={ocupado}
              aria-label={`${textos.euCompro} ${nomeExibido}`}
            >
              <TextoComIcone icone="compras">{textos.euCompro}</TextoComIcone>
            </button>
          ) : null}
          {organizador || euCompro ? (
            <button
              className={`botao-mini ${item.compraFeita ? "botao-mini-apoio" : "botao-mini-feito"}`}
              type="button"
              onClick={() => void correr(() => onFeito(!item.compraFeita))}
              disabled={ocupado}
              aria-label={`${item.compraFeita ? textos.reabrir : textos.feito} ${nomeExibido}`}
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
      </div>
      {podeVirar ? (
        <button
          className="carta-flip-face carta-flip-verso carta-flip-toque item-compra-verso"
          type="button"
          aria-hidden={!virado}
          inert={!virado}
          aria-label={`${textos.voltarItemCompra}: ${nomeExibido}`}
          onClick={(evento) => {
            evento.stopPropagation();
            virarCard();
          }}
        >
          <span className="ajuda">{textos.precoUnidade}</span>
          <strong>{formatarDinheiro(item.preco ?? 0)}</strong>
          {item.quantidade ? (
            <span className="item-compra-verso-total">
              {textos.total} · {formatarDinheiro(totalDoItem(item.preco ?? 0, item.quantidade))}
            </span>
          ) : null}
        </button>
      ) : null}
      </div>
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
