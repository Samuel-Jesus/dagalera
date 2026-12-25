"use client";

import { useState } from "react";
import { useIdioma } from "@/componentes/provedor-idioma";
import { LIMITE_TAG, LIMITE_TAGS, mesmaTag, normalizarTag, TAG_CHURRASCO } from "@/lib/tags-item";
import { textoTag } from "@/lib/textos";

export function ChipsTags({ tags }: { tags: string[] }) {
  const { idioma } = useIdioma();
  if (tags.length === 0) return null;
  return (
    <span className="item-tags">
      {tags.map((tag) => (
        <span key={tag} className={`item-tag${mesmaTag(tag, TAG_CHURRASCO) ? " item-tag-churrasco" : ""}`}>
          {textoTag(tag, idioma)}
        </span>
      ))}
    </span>
  );
}

export function FiltroTags({
  tags,
  ativa,
  onAtiva,
}: {
  tags: string[];
  ativa: string | null;
  onAtiva: (valor: string | null) => void;
}) {
  const { idioma, textos } = useIdioma();
  if (tags.length === 0) return null;
  return (
    <div className="filtro-tags" role="group" aria-label={textos.filtrarTag}>
      <button
        type="button"
        className={ativa == null ? "ligada" : undefined}
        aria-pressed={ativa == null}
        onClick={() => onAtiva(null)}
      >
        {textos.todas}
      </button>
      {tags.map((tag) => (
        <button
          key={tag}
          type="button"
          className={[
            ativa && mesmaTag(ativa, tag) ? "ligada" : "",
            mesmaTag(tag, TAG_CHURRASCO) ? "item-tag-churrasco" : "",
          ]
            .filter(Boolean)
            .join(" ") || undefined}
          aria-pressed={Boolean(ativa && mesmaTag(ativa, tag))}
          onClick={() => onAtiva(ativa && mesmaTag(ativa, tag) ? null : tag)}
        >
          {textoTag(tag, idioma)}
        </button>
      ))}
    </div>
  );
}

export function CamposTags({
  id,
  tags,
  sugestoes,
  onTags,
}: {
  id: string;
  tags: string[];
  sugestoes: string[];
  onTags: (valor: string[]) => void;
}) {
  const { idioma, textos } = useIdioma();
  const [rascunho, setRascunho] = useState("");
  const opcoes = [TAG_CHURRASCO, ...sugestoes.filter((tag) => !mesmaTag(tag, TAG_CHURRASCO))];
  for (const tag of tags) {
    if (!opcoes.some((atual) => mesmaTag(atual, tag))) opcoes.push(tag);
  }

  function alternar(tag: string) {
    if (tags.some((atual) => mesmaTag(atual, tag))) {
      onTags(tags.filter((atual) => !mesmaTag(atual, tag)));
      return;
    }
    if (tags.length >= LIMITE_TAGS) return;
    onTags([...tags, tag]);
  }

  function incluir() {
    const tag = normalizarTag(rascunho);
    if (!tag) return;
    if (!tags.some((atual) => mesmaTag(atual, tag)) && tags.length < LIMITE_TAGS) {
      onTags([...tags, tag]);
    }
    setRascunho("");
  }

  return (
    <div className="campo-tags">
      <p className="campo-tags-rotulo" id={`${id}-rotulo`}>
        {textos.tags}
      </p>
      <div className="campo-tags-opcoes" role="group" aria-labelledby={`${id}-rotulo`}>
        {opcoes.map((tag) => {
          const ligada = tags.some((atual) => mesmaTag(atual, tag));
          return (
            <button
              key={tag}
              type="button"
              className={[ligada ? "ligada" : "", mesmaTag(tag, TAG_CHURRASCO) ? "item-tag-churrasco" : ""]
                .filter(Boolean)
                .join(" ") || undefined}
              aria-pressed={ligada}
              onClick={() => alternar(tag)}
            >
              {textoTag(tag, idioma)}
            </button>
          );
        })}
      </div>
      {tags.length < LIMITE_TAGS ? (
        <div className="campo-tags-nova">
          <label htmlFor={`${id}-nova`}>{textos.outraTag}</label>
          <input
            id={`${id}-nova`}
            type="text"
            value={rascunho}
            maxLength={LIMITE_TAG}
            placeholder={textos.outraTag}
            onChange={(evento) => setRascunho(evento.target.value)}
            onKeyDown={(evento) => {
              if (evento.key === "Enter") {
                evento.preventDefault();
                incluir();
              }
            }}
          />
          <button type="button" onClick={incluir} disabled={!normalizarTag(rascunho)}>
            {textos.incluir}
          </button>
        </div>
      ) : null}
    </div>
  );
}
