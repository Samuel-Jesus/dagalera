"use client";

import { useId } from "react";

type TamanhoAvatar = "sm" | "md";

const PELES = ["#f8d7c0", "#efc09a", "#d9a06e", "#b8754a", "#8a4e32", "#5c3424"];
const CABELOS = ["#2a211c", "#4a2f22", "#7a4a28", "#c4a15a", "#d9c7a2", "#8b3a2a", "#1c2430"];
const FUNDOS = ["#c9a8ff", "#ffb3d1", "#9ec8ff", "#a8f0d0", "#ffe58a", "#ffb38a"];
const ROUPAS = ["#6d4fbf", "#c45384", "#2f6fad", "#1f8a68", "#b08916", "#c45e28"];

function semente(id: string): number {
  let hash = 2166136261;
  for (let i = 0; i < id.length; i += 1) {
    hash ^= id.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function escolher<T>(lista: T[], valor: number): T {
  return lista[valor % lista.length];
}

function Cabelo({ estilo, cor }: { estilo: number; cor: string }) {
  if (estilo === 1) {
    return (
      <>
        <ellipse cx="40" cy="46" rx="22" ry="24" fill={cor} />
        <path d="M18 42c1 16 6 24 10 26h-8c-5-8-6-18-2-26z" fill={cor} />
        <path d="M62 42c-1 16-6 24-10 26h8c5-8 6-18 2-26z" fill={cor} />
      </>
    );
  }
  if (estilo === 2) {
    return (
      <>
        <ellipse cx="40" cy="30" rx="20" ry="16" fill={cor} />
        <circle cx="40" cy="16" r="8" fill={cor} />
      </>
    );
  }
  if (estilo === 3) {
    return (
      <>
        <circle cx="28" cy="26" r="9" fill={cor} />
        <circle cx="40" cy="20" r="10" fill={cor} />
        <circle cx="52" cy="26" r="9" fill={cor} />
        <circle cx="24" cy="34" r="7" fill={cor} />
        <circle cx="56" cy="34" r="7" fill={cor} />
      </>
    );
  }
  if (estilo === 4) {
    return (
      <>
        <path d="M22 36c2-16 12-24 22-24 8 0 16 5 18 14-8-4-18-3-26 2-6 3-10 6-14 8z" fill={cor} />
        <ellipse cx="36" cy="28" rx="18" ry="12" fill={cor} />
      </>
    );
  }
  return (
    <>
      <ellipse cx="40" cy="30" rx="20" ry="15" fill={cor} />
      <path d="M20 36c1-12 8-20 20-20s19 8 20 20c-6-6-13-8-20-8s-14 2-20 8z" fill={cor} />
    </>
  );
}

export function AvatarClay({
  id,
  nome,
  tamanho = "md",
}: {
  id: string;
  nome: string;
  tamanho?: TamanhoAvatar;
}) {
  const uid = useId().replace(/:/g, "");
  const hash = semente(id);
  const pele = escolher(PELES, hash);
  const cabelo = escolher(CABELOS, hash >> 4);
  const fundo = escolher(FUNDOS, hash >> 8);
  const roupa = escolher(ROUPAS, hash >> 12);
  const estilo = (hash >> 16) % 5;
  const oculos = ((hash >> 20) & 1) === 1;

  return (
    <span className={`avatar-clay avatar-clay-${tamanho}`} title={nome} aria-hidden="true">
      <svg viewBox="0 0 80 80" role="presentation">
        <defs>
          <radialGradient id={`${uid}-fundo`} cx="35%" cy="28%" r="75%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
            <stop offset="55%" stopColor={fundo} />
            <stop offset="100%" stopColor={fundo} />
          </radialGradient>
          <radialGradient id={`${uid}-pele`} cx="38%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.38" />
            <stop offset="42%" stopColor={pele} />
            <stop offset="100%" stopColor={pele} />
          </radialGradient>
          <radialGradient id={`${uid}-roupa`} cx="40%" cy="20%" r="80%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
            <stop offset="50%" stopColor={roupa} />
            <stop offset="100%" stopColor={roupa} />
          </radialGradient>
        </defs>
        <circle cx="40" cy="40" r="40" fill={`url(#${uid}-fundo)`} />
        <ellipse cx="40" cy="74" rx="24" ry="16" fill={`url(#${uid}-roupa)`} />
        <ellipse cx="40" cy="68" rx="10" ry="6" fill={pele} />
        <Cabelo estilo={estilo} cor={cabelo} />
        <circle cx="23" cy="42" r="5" fill={pele} />
        <circle cx="57" cy="42" r="5" fill={pele} />
        <circle cx="40" cy="40" r="18" fill={`url(#${uid}-pele)`} />
        <ellipse cx="40" cy="51" rx="11" ry="6" fill="rgba(58, 46, 92, 0.1)" />
        <ellipse cx="33" cy="40" rx="2.3" ry="2.8" fill="#3a2e5c" />
        <ellipse cx="47" cy="40" rx="2.3" ry="2.8" fill="#3a2e5c" />
        <circle cx="33.7" cy="39.2" r="0.7" fill="#fff" />
        <circle cx="47.7" cy="39.2" r="0.7" fill="#fff" />
        <ellipse cx="28" cy="46" rx="3.2" ry="1.8" fill="#ffb3d1" opacity="0.8" />
        <ellipse cx="52" cy="46" rx="3.2" ry="1.8" fill="#ffb3d1" opacity="0.8" />
        <path d="M34 49c2.2 2.4 9.8 2.4 12 0" fill="none" stroke="#3a2e5c" strokeWidth="1.6" strokeLinecap="round" />
        {oculos ? (
          <g fill="none" stroke="#3a2e5c" strokeWidth="1.5">
            <circle cx="33" cy="40" r="5.2" />
            <circle cx="47" cy="40" r="5.2" />
            <path d="M38.2 40h3.6" />
          </g>
        ) : null}
        <ellipse cx="32" cy="30" rx="8" ry="4" fill="#fff" opacity="0.28" />
      </svg>
    </span>
  );
}
