"use client";

import { useEffect, useRef, useState } from "react";
import { IconeClay } from "@/componentes/icone-clay";

export function CoroaOrganiza({ rotulo }: { rotulo: string }) {
  const [aberta, setAberta] = useState(false);
  const raiz = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!aberta) return;
    function fechar(evento: PointerEvent) {
      if (!raiz.current?.contains(evento.target as Node)) setAberta(false);
    }
    function tecla(evento: KeyboardEvent) {
      if (evento.key === "Escape") setAberta(false);
    }
    document.addEventListener("pointerdown", fechar);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("pointerdown", fechar);
      document.removeEventListener("keydown", tecla);
    };
  }, [aberta]);

  return (
    <span className="coroa-organiza" ref={raiz}>
      <button
        className="coroa-organiza-botao"
        type="button"
        aria-expanded={aberta}
        aria-label={rotulo}
        onClick={(evento) => {
          evento.stopPropagation();
          setAberta((atual) => !atual);
        }}
      >
        <IconeClay nome="coroa" tamanho="sm" />
      </button>
      {aberta ? <span className="coroa-rotulo">{rotulo}</span> : null}
    </span>
  );
}
