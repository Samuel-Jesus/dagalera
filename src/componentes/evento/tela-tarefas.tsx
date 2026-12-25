"use client";

import { useState } from "react";
import type { EnviarAcao } from "@/componentes/evento/acoes";
import { CartaoTarefa } from "@/componentes/evento/cartao-tarefa";
import { ResumoLista } from "@/componentes/evento/resumo-lista";
import { pesoTarefa } from "@/componentes/evento/telas";
import { TextoComIcone, TituloComIcone } from "@/componentes/icone-clay";
import type { EventoAberto } from "@/lib/tipos";

export function TelaTarefas({
  dados,
  eventoId,
  eventoAberto,
  podeOrganizar,
  enviando,
  tituloTarefa,
  escolha,
  menuAberto,
  onTituloTarefa,
  onEscolha,
  onMenuAberto,
  enviar,
  setAviso,
}: {
  dados: EventoAberto;
  eventoId: string;
  eventoAberto: boolean;
  podeOrganizar: boolean;
  enviando: boolean;
  tituloTarefa: string;
  escolha: string | null;
  menuAberto: string | null;
  onTituloTarefa: (valor: string) => void;
  onEscolha: (valor: string | null) => void;
  onMenuAberto: (valor: string | null) => void;
  enviar: EnviarAcao;
  setAviso: (valor: string) => void;
}) {
  const [adicionandoTarefa, setAdicionandoTarefa] = useState(false);
  const [adicionandoOcupado, setAdicionandoOcupado] = useState(false);
  const [prazoTarefa, setPrazoTarefa] = useState("");

  return (
    <section className="cartao bloco" id="tarefas">
      <div className="secao-cabeca">
        <h2 className="titulo-secao">
          <TituloComIcone icone="tarefas">Tarefas</TituloComIcone>
        </h2>
        {podeOrganizar ? (
          <button
            className="botao-mini botao-assumir"
            type="button"
            aria-expanded={adicionandoTarefa}
            aria-controls="form-tarefa"
            onClick={() => setAdicionandoTarefa((atual) => !atual)}
          >
            <TextoComIcone icone={adicionandoTarefa ? "fechar" : "adicionar"}>
              {adicionandoTarefa ? "Fechar" : "Adicionar tarefa"}
            </TextoComIcone>
          </button>
        ) : null}
      </div>
      {podeOrganizar && adicionandoTarefa ? (
        <form
          id="form-tarefa"
          className="mini-form"
            onSubmit={async (evento) => {
            evento.preventDefault();
            setAdicionandoOcupado(true);
            try {
              const ok = Boolean(
                await enviar(`/api/eventos/${eventoId}/tarefas`, "POST", { titulo: tituloTarefa, prazo: prazoTarefa }),
              );
              if (ok) {
                onTituloTarefa("");
                setPrazoTarefa("");
                setAviso("Tarefa adicionada.");
              }
            } finally {
              setAdicionandoOcupado(false);
            }
          }}
        >
          <div className="campo">
            <label htmlFor="titulo-tarefa">Nova tarefa</label>
            <input
              id="titulo-tarefa"
              type="text"
              value={tituloTarefa}
              onChange={(evento) => onTituloTarefa(evento.target.value)}
              required
              maxLength={80}
              placeholder="Buscar o som"
            />
          </div>
          <div className="campo">
            <label htmlFor="prazo-tarefa">Prazo, se houver</label>
            <input
              id="prazo-tarefa"
              type="date"
              value={prazoTarefa}
              onChange={(evento) => setPrazoTarefa(evento.target.value)}
            />
          </div>
          <button className="botao botao-secundario" type="submit" disabled={adicionandoOcupado}>
            <TextoComIcone icone="adicionar">{adicionandoOcupado ? "Adicionando…" : "Adicionar tarefa"}</TextoComIcone>
          </button>
        </form>
      ) : null}

      {dados.tarefas.length === 0 ? (
        <p className="vazio">Nenhuma tarefa ainda.</p>
      ) : (
        <>
          <ResumoLista
            total={dados.tarefas.length}
            totalUm="tarefa"
            totalVarios="tarefas"
            pendentes={dados.tarefas.filter((tarefa) => !tarefa.feita && tarefa.responsaveis.length === 0).length}
            pendenteTexto="sem ninguém"
            feitas={dados.tarefas.filter((tarefa) => tarefa.feita).length}
            feitaUm="feita"
            feitaVarios="feitas"
          />
          <div className="pilha">
            {[...dados.tarefas].sort((a, b) => pesoTarefa(a) - pesoTarefa(b)).map((tarefa, indice, lista) => (
              <CartaoTarefa
                key={tarefa.id}
                tarefa={tarefa}
                eu={dados.eu}
                organizador={podeOrganizar}
                encerrado={!eventoAberto}
                participantes={dados.participantes}
                escolha={escolha}
                setEscolha={onEscolha}
                menuAberto={menuAberto === `tarefa-${tarefa.id}`}
                setMenuAberto={(aberto) => onMenuAberto(aberto ? `tarefa-${tarefa.id}` : null)}
                acima={indice === lista.length - 1}
                enviando={enviando}
                onPapel={async (ativo, participanteId) => {
                  const ok = Boolean(
                    await enviar(
                      `/api/eventos/${eventoId}/tarefas/${tarefa.id}/papel`,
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
                      setAviso(pessoa ? `${pessoa.nome} saiu da tarefa de ${tarefa.titulo}.` : "Responsável removido.");
                    } else if (!ativo) {
                      setAviso(`Você saiu da tarefa de ${tarefa.titulo}.`);
                    } else if (pessoa) {
                      setAviso(`${pessoa.nome} ficou com a tarefa de ${tarefa.titulo}.`);
                    } else {
                      setAviso(`Você ficou com a tarefa de ${tarefa.titulo}.`);
                    }
                  }
                }}
                onFeito={async (feita) => {
                  const ok = Boolean(await enviar(`/api/eventos/${eventoId}/tarefas/${tarefa.id}/feito`, "POST", { feita }));
                  if (ok) setAviso(feita ? `Tarefa feita: ${tarefa.titulo}.` : `Tarefa reaberta: ${tarefa.titulo}.`);
                }}
                onSalvar={async (titulo, prazo) => {
                  const ok = Boolean(
                    await enviar(`/api/eventos/${eventoId}/tarefas/${tarefa.id}`, "PATCH", { titulo, prazo }),
                  );
                  if (ok) setAviso("Tarefa atualizada.");
                  return ok;
                }}
                onRemover={async () => {
                  const ok = Boolean(await enviar(`/api/eventos/${eventoId}/tarefas/${tarefa.id}`, "DELETE"));
                  if (ok) setAviso("Tarefa removida.");
                }}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
