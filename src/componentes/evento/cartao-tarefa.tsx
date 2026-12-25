"use client";

import { useEffect, useState } from "react";
import { AvatarClay } from "@/componentes/avatar-clay";
import { EscolhaPessoas } from "@/componentes/evento/escolha-pessoas";
import { MenuMais } from "@/componentes/evento/menu-mais";
import { IconeClay, TextoComIcone } from "@/componentes/icone-clay";
import { textoData } from "@/lib/quando";
import type { PessoaPublica, TarefaPublica } from "@/lib/tipos";

export function CartaoTarefa({
  tarefa,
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
  onSalvar,
  onRemover,
}: {
  tarefa: TarefaPublica;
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
  onFeito: (feita: boolean) => Promise<void>;
  onSalvar: (titulo: string, prazo: string) => Promise<boolean>;
  onRemover: () => Promise<void>;
}) {
  const euFaco = tarefa.responsaveis.some((pessoa) => pessoa.id === eu.id);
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
  const [titulo, setTitulo] = useState(tarefa.titulo);
  const [prazo, setPrazo] = useState(tarefa.prazo ?? "");
  const escolhaId = `tarefa-${tarefa.id}`;
  const prazoPassou = Boolean(tarefa.prazo && !tarefa.feita && tarefa.prazo < hojeLocal());

  useEffect(() => {
    if (!editando) {
      setTitulo(tarefa.titulo);
      setPrazo(tarefa.prazo ?? "");
    }
  }, [editando, tarefa.prazo, tarefa.titulo]);

  if (editando) {
    return (
      <article className="item item-tarefa">
        <form
          className="item-edicao"
          onSubmit={(evento) => {
            evento.preventDefault();
            void correr(async () => {
              const ok = await onSalvar(titulo, prazo);
              if (ok) setEditando(false);
            });
          }}
        >
          <div className="campo">
            <label htmlFor={`editar-tarefa-${tarefa.id}`}>O que fazer</label>
            <input
              id={`editar-tarefa-${tarefa.id}`}
              type="text"
              value={titulo}
              onChange={(evento) => setTitulo(evento.target.value)}
              required
              maxLength={80}
            />
          </div>
          <div className="campo">
            <label htmlFor={`editar-prazo-${tarefa.id}`}>Prazo, se houver</label>
            <input
              id={`editar-prazo-${tarefa.id}`}
              type="date"
              value={prazo}
              onChange={(evento) => setPrazo(evento.target.value)}
            />
          </div>
          <div className="acoes">
            <button className="botao botao-secundario" type="submit" disabled={ocupado}>
              <TextoComIcone icone="salvar">{ocupado ? "Salvando…" : "Salvar tarefa"}</TextoComIcone>
            </button>
            <button
              className="botao botao-secundario"
              type="button"
              onClick={() => {
                setEditando(false);
                setTitulo(tarefa.titulo);
                setPrazo(tarefa.prazo ?? "");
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
    <article className={`item item-tarefa${tarefa.feita ? " item-feito" : ""}${menuAberto ? " menu-aberto" : ""}`}>
      <div className="item-cabeca">
        <div className="item-titulo">
          <h3>{tarefa.titulo}</h3>
          {tarefa.prazo ? (
            <p className={prazoPassou ? "pendente" : "item-prazo"}>
              {prazoPassou ? (
                <>
                  <IconeClay nome="aviso" tamanho="sm" />
                  Prazo passou · {textoData(tarefa.prazo)}
                </>
              ) : (
                <>Até {textoData(tarefa.prazo)}</>
              )}
            </p>
          ) : null}
          {tarefa.feita ? (
            <p className="item-estado">
              <IconeClay nome="feito" tamanho="sm" />
              Feita
            </p>
          ) : tarefa.responsaveis.length === 0 ? (
            <p className="pendente">
              <IconeClay nome="aviso" tamanho="sm" />
              Falta alguém fazer
            </p>
          ) : null}
          {tarefa.responsaveis.map((pessoa) => (
            <span key={pessoa.id} className={`item-quem${pessoa.id === eu.id ? " eu" : ""}`}>
              <AvatarClay id={pessoa.id} nome={pessoa.nome} tamanho="sm" />
              <span>{pessoa.id === eu.id ? `Você · ${pessoa.nome}` : pessoa.nome}</span>
              {organizador && !tarefa.feita ? (
                <button
                  className="item-quem-tirar"
                  type="button"
                  onClick={() => void correr(() => onPapel(false, pessoa.id))}
                  disabled={ocupado}
                  aria-label={`Tirar ${pessoa.nome} da tarefa ${tarefa.titulo}`}
                >
                  Tirar
                </button>
              ) : null}
            </span>
          ))}
        </div>
        {organizador ? (
          <MenuMais
            aberto={menuAberto}
            acima={acima}
            rotulo={`Opções de ${tarefa.titulo}`}
            onToggle={() => setMenuAberto(!menuAberto)}
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuAberto(false);
                setEscolha(null);
                setRemovendo(false);
                setTitulo(tarefa.titulo);
                setPrazo(tarefa.prazo ?? "");
                setEditando(true);
              }}
            >
              <TextoComIcone icone="editar">Editar tarefa</TextoComIcone>
            </button>
            {tarefa.feita ? null : (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuAberto(false);
                  setRemovendo(false);
                  setEscolha(escolha === escolhaId ? null : escolhaId);
                }}
              >
                <TextoComIcone icone="cadastrar">Colocar alguém</TextoComIcone>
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
              <TextoComIcone icone="remover">Remover tarefa</TextoComIcone>
            </button>
          </MenuMais>
        ) : null}
      </div>
      {!encerrado && (!tarefa.feita || organizador || euFaco) ? (
        <div className="linha-acoes item-acoes-compactas">
          {tarefa.feita ? null : (
            <button
              className={`botao-mini${euFaco ? " botao-mini-quiet" : " botao-assumir"}`}
              type="button"
              disabled={ocupado}
              aria-label={`${euFaco ? "Não vou fazer" : "Eu faço"} ${tarefa.titulo}`}
              onClick={() => void correr(() => onPapel(!euFaco))}
            >
              <TextoComIcone icone={euFaco ? "sair" : "tarefas"}>
                {euFaco ? "Não vou fazer" : "Eu faço"}
              </TextoComIcone>
            </button>
          )}
          {organizador || (euFaco && tarefa.responsaveis.length > 0) ? (
            <button
              className={`botao-mini ${tarefa.feita ? "botao-mini-apoio" : "botao-mini-feito"}`}
              type="button"
              disabled={ocupado}
              onClick={() => void correr(() => onFeito(!tarefa.feita))}
            >
              <TextoComIcone icone={tarefa.feita ? "reabrir" : "feito"}>
                {tarefa.feita ? "Reabrir" : "Feita"}
              </TextoComIcone>
            </button>
          ) : null}
        </div>
      ) : null}
      {escolha === escolhaId && !tarefa.feita ? (
        <div className="item-escolha">
          <p className="ajuda">Toque no nome de quem vai fazer.</p>
          <EscolhaPessoas
            participantes={participantes}
            ocupados={tarefa.responsaveis}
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
          <p className="ajuda">Essa tarefa sai da lista.</p>
          <div className="linha-acoes">
            <button className="botao-mini perigo" type="button" disabled={ocupado} onClick={() => void correr(() => onRemover())}>
              <TextoComIcone icone="remover">{ocupado ? "Removendo…" : "Remover tarefa"}</TextoComIcone>
            </button>
            <button className="botao-mini" type="button" onClick={() => setRemovendo(false)}>
              Manter tarefa
            </button>
          </div>
        </div>
      ) : null}
    </article>
  );
}

function hojeLocal(): string {
  const agora = new Date();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${agora.getFullYear()}-${mes}-${dia}`;
}
