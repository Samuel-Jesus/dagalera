"use client";

import { useEffect, useState, type ReactNode } from "react";

export const DURACAO_SAIDA = 180;

function prefereMenosMovimento() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function usePresencaAnimada(aberto: boolean, duracao = DURACAO_SAIDA) {
  const [montado, setMontado] = useState(aberto);
  const [saindo, setSaindo] = useState(false);

  useEffect(() => {
    if (aberto) {
      setMontado(true);
      setSaindo(false);
      return;
    }
    if (!montado) return;
    if (prefereMenosMovimento()) {
      setMontado(false);
      setSaindo(false);
      return;
    }
    setSaindo(true);
    const id = window.setTimeout(() => {
      setMontado(false);
      setSaindo(false);
    }, duracao);
    return () => window.clearTimeout(id);
  }, [aberto, duracao, montado]);

  return { montado, saindo };
}

export function CamadaAnimada({
  aberto,
  className,
  role,
  children,
}: {
  aberto: boolean;
  className: string;
  role?: string;
  children: ReactNode;
}) {
  const { montado, saindo } = usePresencaAnimada(aberto);
  if (!montado) return null;
  return (
    <div className={`${className}${saindo ? " saindo" : ""}`} role={role}>
      {children}
    </div>
  );
}
