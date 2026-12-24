"use client";

import { IconeClay } from "@/componentes/icone-clay";
import { ABAS_APP, abaDaTela, type TelaEvento } from "@/componentes/evento/telas";

export function BarraApp({
  tela,
  maisAberto,
  onIr,
  onMais,
}: {
  tela: TelaEvento;
  maisAberto: boolean;
  onIr: (tela: TelaEvento) => void;
  onMais: () => void;
}) {
  return (
    <nav className={`barra-app${maisAberto ? " acima" : ""}`} aria-label="Telas do evento">
      {ABAS_APP.map((aba) => {
        const ativa = maisAberto ? aba.id === "mais" : abaDaTela(tela) === aba.id;
        const ehMais = aba.id === "mais";
        return (
          <button
            key={aba.id}
            type="button"
            className={`${ativa ? "ativa" : ""}${ehMais ? " botao-mais" : ""}`.trim() || undefined}
            aria-current={!maisAberto && ativa ? "page" : undefined}
            aria-expanded={ehMais ? maisAberto : undefined}
            aria-haspopup={ehMais ? "dialog" : undefined}
            onClick={() => (ehMais ? onMais() : onIr(aba.id))}
          >
            <IconeClay nome={aba.icone} tamanho="sm" />
            <span>{aba.rotulo}</span>
          </button>
        );
      })}
    </nav>
  );
}
