"use client";

import Link from "next/link";
import { useIdioma } from "@/componentes/provedor-idioma";
import { EscolhaIdioma } from "@/componentes/escolha-idioma";
import { TextoComIcone } from "@/componentes/icone-clay";

export function EventoAusente() {
  const { textos } = useIdioma();
  return (
    <section className="cartao">
      <h1>{textos.eventoAusente}</h1>
      <p className="ajuda">{textos.eventoAusenteAjuda}</p>
      <Link className="botao" href="/">
        <TextoComIcone icone="inicio">{textos.irInicio}</TextoComIcone>
      </Link>
      <EscolhaIdioma />
    </section>
  );
}
