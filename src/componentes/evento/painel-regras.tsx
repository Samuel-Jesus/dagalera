"use client";

import { useState } from "react";
import { GavetaEvento, useFecharGaveta } from "@/componentes/evento/gaveta-evento";
import { EditorRico } from "@/componentes/editor-rico";
import { IconeClay, TextoComIcone, TituloComIcone } from "@/componentes/icone-clay";
import { useIdioma } from "@/componentes/provedor-idioma";
import { TextoMarkdown } from "@/componentes/texto-markdown";

export function PainelRegras({
  aberto,
  aviso,
  podeOrganizar,
  editandoAviso,
  avisoTexto,
  onFechar,
  onAvisoTexto,
  onEditandoAviso,
  onSalvar,
}: {
  aberto: boolean;
  aviso: string;
  podeOrganizar: boolean;
  editandoAviso: boolean;
  avisoTexto: string;
  enviando: boolean;
  onFechar: () => void;
  onAvisoTexto: (valor: string) => void;
  onEditandoAviso: (valor: boolean) => void;
  onSalvar: () => Promise<void>;
}) {
  const { textos } = useIdioma();
  const [salvando, setSalvando] = useState(false);

  return (
    <GavetaEvento
      aberto={aberto}
      tituloId="titulo-regras-evento"
      className="gaveta-regras"
      ancora=".botao-aviso:not(.botao-notificacoes)"
      onFechar={onFechar}
    >
      <TopoRegras />
      {editandoAviso && podeOrganizar ? (
        <form
          className="mini-form"
          onSubmit={async (evento) => {
            evento.preventDefault();
            setSalvando(true);
            try {
              await onSalvar();
            } finally {
              setSalvando(false);
            }
          }}
        >
          <EditorRico
            id="aviso-evento"
            rotulo={textos.regrasRotulo}
            valor={avisoTexto}
            onChange={onAvisoTexto}
          />
          <div className="acoes">
            <button className="botao botao-secundario" type="submit" disabled={salvando}>
              <TextoComIcone icone="salvar">{salvando ? textos.salvando : textos.salvarRegras}</TextoComIcone>
            </button>
            <button
              className="botao botao-secundario"
              type="button"
              onClick={() => {
                onAvisoTexto(aviso);
                onEditandoAviso(false);
              }}
            >
              {textos.cancelar}
            </button>
          </div>
        </form>
      ) : aviso ? (
        <>
          <TextoMarkdown texto={aviso} />
          {podeOrganizar ? (
            <button
              className="botao botao-secundario"
              type="button"
              onClick={() => {
                onAvisoTexto(aviso);
                onEditandoAviso(true);
              }}
            >
              <TextoComIcone icone="editar">{textos.editarRegras}</TextoComIcone>
            </button>
          ) : null}
        </>
      ) : (
        <>
          <p className="vazio">{textos.semRegras}</p>
          {podeOrganizar ? (
            <button
              className="botao botao-secundario"
              type="button"
              onClick={() => {
                onAvisoTexto("");
                onEditandoAviso(true);
              }}
            >
              <TextoComIcone icone="editar">{textos.escreverRegras}</TextoComIcone>
            </button>
          ) : null}
        </>
      )}
    </GavetaEvento>
  );
}

function TopoRegras() {
  const fechar = useFecharGaveta();
  const { textos } = useIdioma();
  return (
    <div className="aviso-evento-topo">
      <h2 className="titulo-secao" id="titulo-regras-evento">
        <TituloComIcone icone="aviso">{textos.regrasEvento}</TituloComIcone>
      </h2>
      <button
        className="botao-mini botao-fechar-aviso"
        type="button"
        aria-label={textos.fecharRegras}
        onClick={fechar}
      >
        <IconeClay nome="fechar" tamanho="sm" />
      </button>
    </div>
  );
}
