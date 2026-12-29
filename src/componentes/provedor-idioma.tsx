"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { lerIdiomaSalvo, salvarIdioma, type Idioma } from "@/lib/idioma";
import { atualizarIdiomaDoPush } from "@/lib/push-cliente";
import { textosDe, type Textos } from "@/lib/textos";

type ValorIdioma = {
  idioma: Idioma;
  textos: Textos;
  definirIdioma: (idioma: Idioma) => void;
};

const IdiomaContexto = createContext<ValorIdioma | null>(null);

export function ProvedorIdioma({
  children,
  idiomaInicial = "pt",
}: {
  children: ReactNode;
  idiomaInicial?: Idioma;
}) {
  const [idioma, setIdioma] = useState<Idioma>(idiomaInicial);

  useEffect(() => {
    const salvo = lerIdiomaSalvo();
    setIdioma(salvo);
    document.documentElement.lang = salvo === "en" ? "en" : "pt-BR";
  }, []);

  const valor = useMemo<ValorIdioma>(
    () => ({
      idioma,
      textos: textosDe(idioma),
      definirIdioma: (proximo) => {
        salvarIdioma(proximo);
        setIdioma(proximo);
        void atualizarIdiomaDoPush(proximo);
      },
    }),
    [idioma],
  );

  return <IdiomaContexto.Provider value={valor}>{children}</IdiomaContexto.Provider>;
}

export function useIdioma() {
  const valor = useContext(IdiomaContexto);
  if (!valor) throw new Error("Idioma fora do provedor.");
  return valor;
}
