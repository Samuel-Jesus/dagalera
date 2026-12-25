"use client";

import { useIdioma } from "@/componentes/provedor-idioma";

function BandeiraBrasil() {
  return (
    <svg className="escolha-idioma-bandeira" viewBox="0 0 20 14" aria-hidden="true">
      <rect width="20" height="14" rx="2" fill="#009c3b" />
      <polygon points="10,1.6 18.2,7 10,12.4 1.8,7" fill="#ffdf00" />
      <circle cx="10" cy="7" r="3.05" fill="#002776" />
      <path d="M7.2 7.15c1.7-.85 3.9-.85 5.6 0" fill="none" stroke="#fff" strokeWidth="0.55" />
    </svg>
  );
}

function BandeiraEstadosUnidos() {
  return (
    <svg className="escolha-idioma-bandeira" viewBox="0 0 20 14" aria-hidden="true">
      <rect width="20" height="14" rx="2" fill="#fff" />
      <path
        fill="#b22234"
        d="M0 1.2h20v1.1H0zm0 2.2h20v1.1H0zm0 2.2h20v1.1H0zm0 2.2h20v1.1H0zm0 2.2h20v1.1H0zm0 2.2h20v1.1H0z"
      />
      <path fill="#3c3b6e" d="M0 2h8.6v6.2H0z" />
      <g fill="#fff">
        <circle cx="1.5" cy="3.2" r="0.38" />
        <circle cx="3.1" cy="3.2" r="0.38" />
        <circle cx="4.7" cy="3.2" r="0.38" />
        <circle cx="6.3" cy="3.2" r="0.38" />
        <circle cx="7.7" cy="3.2" r="0.38" />
        <circle cx="2.3" cy="4.4" r="0.38" />
        <circle cx="3.9" cy="4.4" r="0.38" />
        <circle cx="5.5" cy="4.4" r="0.38" />
        <circle cx="7.1" cy="4.4" r="0.38" />
        <circle cx="1.5" cy="5.6" r="0.38" />
        <circle cx="3.1" cy="5.6" r="0.38" />
        <circle cx="4.7" cy="5.6" r="0.38" />
        <circle cx="6.3" cy="5.6" r="0.38" />
        <circle cx="7.7" cy="5.6" r="0.38" />
        <circle cx="2.3" cy="6.8" r="0.38" />
        <circle cx="3.9" cy="6.8" r="0.38" />
        <circle cx="5.5" cy="6.8" r="0.38" />
        <circle cx="7.1" cy="6.8" r="0.38" />
      </g>
    </svg>
  );
}

export function EscolhaIdioma() {
  const { idioma, textos, definirIdioma } = useIdioma();
  return (
    <div className="escolha-idioma" role="group" aria-label={textos.idioma}>
      <button
        type="button"
        className={idioma === "pt" ? "ligada" : undefined}
        aria-pressed={idioma === "pt"}
        onClick={() => definirIdioma("pt")}
      >
        <BandeiraBrasil />
        Português
      </button>
      <button
        type="button"
        className={idioma === "en" ? "ligada" : undefined}
        aria-pressed={idioma === "en"}
        onClick={() => definirIdioma("en")}
      >
        <BandeiraEstadosUnidos />
        English
      </button>
    </div>
  );
}
