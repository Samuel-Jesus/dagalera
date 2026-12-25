"use client";

import { IconeClay } from "@/componentes/icone-clay";
import { useIdioma } from "@/componentes/provedor-idioma";
import { ABAS_APP, abaDaTela, type TelaEvento } from "@/componentes/evento/telas";

export function BarraApp({
  tela,
  maisAberto,
  areas,
  onIr,
  onMais,
}: {
  tela: TelaEvento;
  maisAberto: boolean;
  areas: { pessoas: boolean; compras: boolean; tarefas: boolean };
  onIr: (tela: TelaEvento) => void;
  onMais: () => void;
}) {
  const { textos } = useIdioma();
  const rotulos = {
    inicio: textos.inicio,
    pessoas: textos.pessoas,
    mais: textos.mais,
    compras: textos.compras,
    tarefas: textos.tarefas,
  } as const;
  const abas = ABAS_APP.filter((aba) => {
    if (aba.id === "pessoas") return areas.pessoas;
    if (aba.id === "compras") return areas.compras;
    if (aba.id === "tarefas") return areas.tarefas;
    return true;
  });
  return (
    <nav
      className={`barra-app${maisAberto ? " acima" : ""}`}
      aria-label={textos.telasDoEvento}
      style={{ gridTemplateColumns: `repeat(${abas.length}, 1fr)` }}
    >
      {abas.map((aba) => {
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
            <span>{rotulos[aba.id as keyof typeof rotulos] ?? aba.rotulo}</span>
          </button>
        );
      })}
    </nav>
  );
}
