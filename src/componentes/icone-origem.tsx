"use client";

import { IconeClay } from "@/componentes/icone-clay";
import { useIdioma } from "@/componentes/provedor-idioma";
import type { OrigemBrincadeira } from "@/lib/brincadeiras";
import { textoOrigem } from "@/lib/textos";

export function IconeOrigem({ origem }: { origem: OrigemBrincadeira }) {
  const { idioma } = useIdioma();
  const icone = origem === "youtube" ? "youtube" : origem === "instagram" ? "instagram" : "link";
  return (
    <span className={`origem origem-${origem}`}>
      <IconeClay nome={icone} tamanho="sm" />
      {textoOrigem(origem, idioma)}
    </span>
  );
}
