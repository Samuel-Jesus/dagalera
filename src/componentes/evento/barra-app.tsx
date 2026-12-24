"use client";

import { IconeClay } from "@/componentes/icone-clay";
import { ABAS_APP, abaDaTela, type TelaEvento } from "@/componentes/evento/telas";

export function BarraApp({
  tela,
  onIr,
}: {
  tela: TelaEvento;
  onIr: (tela: TelaEvento) => void;
}) {
  return (
    <nav className="barra-app" aria-label="Telas do evento">
      {ABAS_APP.map((aba) => (
        <button
          key={aba.id}
          type="button"
          className={abaDaTela(tela) === aba.id ? "ativa" : undefined}
          aria-current={abaDaTela(tela) === aba.id ? "page" : undefined}
          onClick={() => onIr(aba.id)}
        >
          <IconeClay nome={aba.icone} tamanho="sm" />
          <span>{aba.rotulo}</span>
        </button>
      ))}
    </nav>
  );
}
