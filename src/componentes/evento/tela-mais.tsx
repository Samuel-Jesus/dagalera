"use client";

import type { TelaEvento } from "@/componentes/evento/telas";
import { IconeClay, TituloComIcone } from "@/componentes/icone-clay";

export function TelaMais({
  organizador,
  onIr,
}: {
  organizador: boolean;
  onIr: (tela: TelaEvento) => void;
}) {
  return (
    <section className="cartao bloco">
      <h2 className="titulo-secao">
        <TituloComIcone icone="mais">Mais</TituloComIcone>
      </h2>
      <div className="lista-mais">
        <button type="button" onClick={() => onIr("churrasco")}>
          <IconeClay nome="churrasco" />
          Churrasco
        </button>
        <button type="button" onClick={() => onIr("brincadeiras")}>
          <IconeClay nome="brincadeiras" />
          Brincadeiras
        </button>
        <button type="button" onClick={() => onIr("compartilhar")}>
          <IconeClay nome="compartilhar" />
          Compartilhar
        </button>
        {organizador ? (
          <button type="button" onClick={() => onIr("ajustes")}>
            <IconeClay nome="ajustes" />
            Ajustes do evento
          </button>
        ) : null}
        <button type="button" onClick={() => onIr("eu")}>
          <IconeClay nome="eu" />
          Minha participação
        </button>
      </div>
    </section>
  );
}
