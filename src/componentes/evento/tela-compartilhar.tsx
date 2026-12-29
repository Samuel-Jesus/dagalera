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
  const link = linkEvento.split("#")[0];

  async function copiar(texto: string, ok: string, falha: string) {
    const copiou = await copiarTexto(texto);
    if (copiou) setAviso(ok);
    else setErro(falha);
  }

  return (
    <section className="cartao bloco bloco-compartilhar">
      <h2 className="titulo-secao">
        <TituloComIcone icone="compartilhar">{textos.compartilhar}</TituloComIcone>
      </h2>
      <p className="ajuda compartilhar-ajuda">{textos.copiaAjuda}</p>

      <div className="compartilhar-bloco">
        <h3 className="compartilhar-titulo">{textos.linkDoEvento}</h3>
        <div className="compartilhar-link">
          <p>{link}</p>
          <button
            className="compartilhar-copiar"
            type="button"
            onClick={() => void copiar(link, textos.linkCopiado, textos.falhaCopiarLink)}
          >
            <TextoComIcone icone="copiar">{textos.copiarLink}</TextoComIcone>
          </button>
        </div>
      </div>

      <div className="compartilhar-bloco">
        <div className="compartilhar-resumo-topo">
          <h3 className="compartilhar-titulo">{textos.resumoParaGrupo}</h3>
          <button
            className="compartilhar-copiar"
            type="button"
            onClick={() => void copiar(textoResumo, textos.resumoCopiado, textos.falhaCopiarResumo)}
          >
            <TextoComIcone icone="copiar">{textos.copiarResumo}</TextoComIcone>
          </button>
        </div>
        <pre className="resumo-grupo">{textoResumo}</pre>
      </div>
    </section>
  );
}
