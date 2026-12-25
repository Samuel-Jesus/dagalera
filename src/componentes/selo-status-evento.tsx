"use client";

import { useIdioma } from "@/componentes/provedor-idioma";
import { textoStatus } from "@/lib/textos";
import type { StatusEvento } from "@/lib/status-evento";

export function SeloStatusEvento({ status }: { status: StatusEvento }) {
  const { idioma } = useIdioma();
  return <span className={`selo-status selo-status-${status}`}>{textoStatus(status, idioma)}</span>;
}
