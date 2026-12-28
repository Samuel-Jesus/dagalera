"use client";

import { useState } from "react";
import type { EnviarAcao } from "@/componentes/evento/acoes";
import { CartaoTarefa } from "@/componentes/evento/cartao-tarefa";
import { GavetaFormulario } from "@/componentes/evento/gaveta-formulario";
import { ResumoLista } from "@/componentes/evento/resumo-lista";
import { pesoTarefa } from "@/componentes/evento/telas";
import { TextoComIcone, TituloComIcone } from "@/componentes/icone-clay";
import { useIdioma } from "@/componentes/provedor-idioma";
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
  const { textos } = useIdioma();
  const [adicionandoTarefa, setAdicionandoTarefa] = useState(false);
  const [adicionandoOcupado, setAdicionandoOcupado] = useState(false);
  const [prazoTarefa, setPrazoTarefa] = useState("");

  return (
    <section className="cartao bloco" id="tarefas">
      <div className="secao-cabeca">
        <h2 className="titulo-secao">
          <TituloComIcone icone="tarefas">{textos.tarefas}</TituloComIcone>
        </h2>
        {podeOrganizar ? (
          <button
            className="botao-mini botao-assumir botao-abre-gaveta"
            type="button"
            aria-expanded={adicionandoTarefa}
            aria-controls="form-tarefa"
            onClick={() => setAdicionandoTarefa(true)}
          >
            <TextoComIcone icone="adicionar">{textos.adicionarTarefa}</TextoComIcone>
          </button>
        ) : null}
      </div>
      {podeOrganizar ? (
        <GavetaFormulario
          aberto={adicionandoTarefa}
          tituloId="titulo-form-tarefa"
          titulo={textos.adicionarTarefa}
          icone="tarefas"
          onFechar={() => setAdicionandoTarefa(false)}
        >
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
                  setAdicionandoTarefa(false);
                  setAviso(textos.tarefaAdicionada);
                }
              } finally {
                setAdicionandoOcupado(false);
              }
            }}
          >
            <div className="campo">
              <label htmlFor="titulo-tarefa">{textos.novaTarefa}</label>
              <input
                id="titulo-tarefa"
                type="text"
                value={tituloTarefa}
                onChange={(evento) => onTituloTarefa(evento.target.value)}
                required
                maxLength={80}
                placeholder={textos.placeholderTarefa}
                autoFocus
              />
            </div>
            <div className="campo">
              <label htmlFor="prazo-tarefa">{textos.prazoSeHouver}</label>
              <input
                id="prazo-tarefa"
                type="date"
                value={prazoTarefa}
                onChange={(evento) => setPrazoTarefa(evento.target.value)}
              />
            </div>
            <button className="botao botao-secundario" type="submit" disabled={adicionandoOcupado}>
              <TextoComIcone icone="adicionar">{adicionandoOcupado ? textos.adicionando : textos.adicionarTarefa}</TextoComIcone>
            </button>
          </form>
        </GavetaFormulario>
      ) : null}

      {dados.tarefas.length === 0 ? (
        <p className="vazio">{textos.nenhumaTarefa}</p>
      ) : (
        <>
          <ResumoLista
            total={dados.tarefas.length}
            totalUm={textos.tarefa}
            totalVarios={textos.tarefasPlural}
            pendentes={dados.tarefas.filter((tarefa) => !tarefa.feita && tarefa.responsaveis.length === 0).length}
            pendenteTexto={textos.semNinguem}
            feitas={dados.tarefas.filter((tarefa) => tarefa.feita).length}
            feitaUm={textos.feitaUm}
            feitaVarios={textos.feitas}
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
                      setAviso(pessoa ? textos.saiuDaTarefa(pessoa.nome, tarefa.titulo) : textos.responsavelRemovido);
                    } else if (!ativo) {
                      setAviso(textos.voceSaiuTarefa(tarefa.titulo));
                    } else if (pessoa) {
                      setAviso(textos.ficouComTarefa(pessoa.nome, tarefa.titulo));
                    } else {
                      setAviso(textos.voceFicouTarefa(tarefa.titulo));
                    }
                  }
                }}
                onFeito={async (feita) => {
                  const ok = Boolean(await enviar(`/api/eventos/${eventoId}/tarefas/${tarefa.id}/feito`, "POST", { feita }));
                  if (ok) setAviso(feita ? textos.tarefaFeita(tarefa.titulo) : textos.tarefaReaberta(tarefa.titulo));
                }}
                onSalvar={async (titulo, prazo) => {
                  const ok = Boolean(
                    await enviar(`/api/eventos/${eventoId}/tarefas/${tarefa.id}`, "PATCH", { titulo, prazo }),
                  );
                  if (ok) setAviso(textos.tarefaAtualizada);
                  return ok;
                }}
                onRemover={async () => {
                  const ok = Boolean(await enviar(`/api/eventos/${eventoId}/tarefas/${tarefa.id}`, "DELETE"));
                  if (ok) setAviso(textos.tarefaRemovida);
                }}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
