"use client";

import { useEffect, useState } from "react";
import { useIdioma } from "@/componentes/provedor-idioma";

export type CamposPresencaValor = {
  crianca: boolean;
  naoComeCarne: boolean;
  acompanhantesAdultos: string;
  acompanhantesCriancas: string;
  acompanhantesSemCarne: string;
};

export const CAMPOS_PRESENCA_VAZIOS: CamposPresencaValor = {
  crianca: false,
  naoComeCarne: false,
  acompanhantesAdultos: "0",
  acompanhantesCriancas: "0",
  acompanhantesSemCarne: "0",
};

function temAcompanhante(valor: CamposPresencaValor): boolean {
  return Number(valor.acompanhantesAdultos || 0) + Number(valor.acompanhantesCriancas || 0) > 0;
}

export function CamposPresenca({
  idPrefixo,
  valor,
  onChange,
}: {
  idPrefixo: string;
  valor: CamposPresencaValor;
  onChange: (valor: CamposPresencaValor) => void;
}) {
  const { textos } = useIdioma();
  const [levoAcompanhante, setLevoAcompanhante] = useState(() => temAcompanhante(valor));
  const acompanhantes =
    Number(valor.acompanhantesAdultos || 0) + Number(valor.acompanhantesCriancas || 0);

  useEffect(() => {
    if (temAcompanhante(valor)) setLevoAcompanhante(true);
  }, [valor.acompanhantesAdultos, valor.acompanhantesCriancas]);

  return (
    <div className="campos-presenca">
      <label className="opcao" htmlFor={`${idPrefixo}-crianca`}>
        <input
          id={`${idPrefixo}-crianca`}
          type="checkbox"
          checked={valor.crianca}
          onChange={(evento) => onChange({ ...valor, crianca: evento.target.checked })}
        />
        {textos.souCrianca}
      </label>
      <label className="opcao" htmlFor={`${idPrefixo}-sem-carne`}>
        <input
          id={`${idPrefixo}-sem-carne`}
          type="checkbox"
          checked={valor.naoComeCarne}
          onChange={(evento) => onChange({ ...valor, naoComeCarne: evento.target.checked })}
        />
        {textos.naoComoCarne}
      </label>
      <label className="opcao" htmlFor={`${idPrefixo}-acompanhante`}>
        <input
          id={`${idPrefixo}-acompanhante`}
          type="checkbox"
          checked={levoAcompanhante}
          onChange={(evento) => {
            const marcado = evento.target.checked;
            setLevoAcompanhante(marcado);
            if (!marcado) {
              onChange({
                ...valor,
                acompanhantesAdultos: "0",
                acompanhantesCriancas: "0",
                acompanhantesSemCarne: "0",
              });
            }
          }}
        />
        {textos.levoAcompanhante}
      </label>
      {levoAcompanhante ? (
        <>
          <div className="campo">
            <label htmlFor={`${idPrefixo}-adultos`}>{textos.acompanhantesAdultos}</label>
            <input
              id={`${idPrefixo}-adultos`}
              type="number"
              inputMode="numeric"
              min={0}
              max={20}
              value={valor.acompanhantesAdultos}
              onChange={(evento) => onChange({ ...valor, acompanhantesAdultos: evento.target.value })}
            />
          </div>
          <div className="campo">
            <label htmlFor={`${idPrefixo}-criancas`}>{textos.criancasComigo}</label>
            <input
              id={`${idPrefixo}-criancas`}
              type="number"
              inputMode="numeric"
              min={0}
              max={20}
              value={valor.acompanhantesCriancas}
              onChange={(evento) => onChange({ ...valor, acompanhantesCriancas: evento.target.value })}
            />
          </div>
          {acompanhantes > 0 ? (
            <div className="campo">
              <label htmlFor={`${idPrefixo}-acomp-sem-carne`}>{textos.acompanhantesSemCarne}</label>
              <input
                id={`${idPrefixo}-acomp-sem-carne`}
                type="number"
                inputMode="numeric"
                min={0}
                max={acompanhantes}
                value={valor.acompanhantesSemCarne}
                onChange={(evento) => onChange({ ...valor, acompanhantesSemCarne: evento.target.value })}
              />
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

export function corpoDaPresenca(valor: CamposPresencaValor) {
  const acompanhantesAdultos = Number(valor.acompanhantesAdultos || 0);
  const acompanhantesCriancas = Number(valor.acompanhantesCriancas || 0);
  return {
    perfil: valor.crianca ? "crianca" : "adulto",
    comeCarne: !valor.naoComeCarne,
    acompanhantesAdultos,
    acompanhantesCriancas,
    acompanhantesSemCarne: Math.min(
      Number(valor.acompanhantesSemCarne || 0),
      acompanhantesAdultos + acompanhantesCriancas,
    ),
  };
}
