"use client";

import { useIdioma } from "@/componentes/provedor-idioma";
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
  const { textos } = useIdioma();
  return (
    <section className="cartao bloco">
      <h2 className="titulo-secao">
        <TituloComIcone icone="compartilhar">{textos.compartilhar}</TituloComIcone>
      </h2>
      <p className="ajuda">{textos.copiaAjuda}</p>
      <p className="link-copiado">{linkEvento.split("#")[0]}</p>
      <button
        className="botao botao-secundario"
        type="button"
        onClick={async () => {
          const ok = await copiarTexto(window.location.href.split("#")[0]);
          if (ok) setAviso(textos.linkCopiado);
          else setErro(textos.falhaCopiarLink);
        }}
      >
        <TextoComIcone icone="copiar">{textos.copiarLink}</TextoComIcone>
      </button>
      <pre className="resumo-grupo">{textoResumo}</pre>
      <button
        className="botao botao-secundario"
        type="button"
        onClick={async () => {
          const ok = await copiarTexto(textoResumo);
          if (ok) setAviso(textos.resumoCopiado);
          else setErro(textos.falhaCopiarResumo);
        }}
      >
        <TextoComIcone icone="copiar">{textos.copiarResumo}</TextoComIcone>
      </button>
    </section>
  );
}
