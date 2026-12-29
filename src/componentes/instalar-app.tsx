"use client";

import { useEffect, useState } from "react";
import { IconeClay, TextoComIcone } from "@/componentes/icone-clay";
import { useIdioma } from "@/componentes/provedor-idioma";
import {
  aparelhoIos,
  appJaInstalado,
  ouvirInstalacao,
  pedirInstalacao,
  pedidoInstalarAtual,
} from "@/lib/pwa";

export function InstalarApp({ modo = "atalho" }: { modo?: "atalho" | "mais" }) {
  const { textos } = useIdioma();
  const [pronto, setPronto] = useState(false);
  const [instalado, setInstalado] = useState(false);
  const [ios, setIos] = useState(false);
  const [temPedido, setTemPedido] = useState(false);
  const [ajuda, setAjuda] = useState(false);

  useEffect(() => {
    function atualizar() {
      setInstalado(appJaInstalado());
      setIos(aparelhoIos());
      setTemPedido(Boolean(pedidoInstalarAtual()));
    }
    atualizar();
    setPronto(true);
    return ouvirInstalacao(atualizar);
  }, []);

  if (!pronto || instalado) return null;

  const textoAjuda = ios ? textos.instalarIosAjuda : textos.instalarNavegadorAjuda;

  async function instalar() {
    if (temPedido) {
      const resultado = await pedirInstalacao();
      if (resultado !== "accepted") setAjuda(true);
      return;
    }
    setAjuda((atual) => !atual);
  }

  if (modo === "mais") {
    return (
      <>
        <button className="lista-mais-apoio" type="button" aria-expanded={ajuda} onClick={() => void instalar()}>
          <IconeClay nome="instalar" tamanho="sm" />
          {textos.instalarApp}
        </button>
        {ajuda ? <p className="instalar-ajuda">{textoAjuda}</p> : null}
      </>
    );
  }

  return (
    <div className="instalar-atalho">
      <button className="walkthrough-atalho-link" type="button" aria-expanded={ajuda} onClick={() => void instalar()}>
        <TextoComIcone icone="instalar">{textos.instalarApp}</TextoComIcone>
      </button>
      {ajuda ? <p className="instalar-ajuda">{textoAjuda}</p> : null}
    </div>
  );
}
