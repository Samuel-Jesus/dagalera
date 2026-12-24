"use client";

import { TextoComIcone, TituloComIcone } from "@/componentes/icone-clay";
import { copiarTexto } from "@/lib/copiar-texto";

export function TelaCompartilhar({
  linkEvento,
  textoResumo,
  setAviso,
  setErro,
}: {
  linkEvento: string;
  textoResumo: string;
  setAviso: (valor: string) => void;
  setErro: (valor: string) => void;
}) {
  return (
    <section className="cartao bloco">
      <h2 className="titulo-secao">
        <TituloComIcone icone="compartilhar">Compartilhar</TituloComIcone>
      </h2>
      <p className="ajuda">Copie o link ou o resumo e cole no WhatsApp.</p>
      <p className="link-copiado">{linkEvento.split("#")[0]}</p>
      <button
        className="botao botao-secundario"
        type="button"
        onClick={async () => {
          const ok = await copiarTexto(window.location.href.split("#")[0]);
          if (ok) setAviso("Link copiado.");
          else setErro("Não foi possível copiar o link. Tente de novo.");
        }}
      >
        <TextoComIcone icone="copiar">Copiar link</TextoComIcone>
      </button>
      <pre className="resumo-grupo">{textoResumo}</pre>
      <button
        className="botao botao-secundario"
        type="button"
        onClick={async () => {
          const ok = await copiarTexto(textoResumo);
          if (ok) setAviso("Resumo copiado.");
          else setErro("Não foi possível copiar o resumo. Tente de novo.");
        }}
      >
        <TextoComIcone icone="copiar">Copiar resumo</TextoComIcone>
      </button>
    </section>
  );
}
