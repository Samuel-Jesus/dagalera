"use client";

import { LIMITE_OUTRA_BEBIDA, type DadosBebidas } from "@/lib/bebidas";
import { useIdioma } from "@/componentes/provedor-idioma";

export type CamposBebidasValor = {
  cerveja: boolean;
  refrigerante: boolean;
  agua: boolean;
  outra: string;
};

export function camposDasBebidas(bebidas?: DadosBebidas | null): CamposBebidasValor {
  return {
    cerveja: Boolean(bebidas?.cerveja),
    refrigerante: Boolean(bebidas?.refrigerante),
    agua: Boolean(bebidas?.agua),
    outra: bebidas?.outra ?? "",
  };
}

export function corpoDasBebidas(valor: CamposBebidasValor) {
  return {
    cerveja: valor.cerveja,
    refrigerante: valor.refrigerante,
    agua: valor.agua,
    outra: valor.outra,
  };
}

export function CamposBebidas({
  idPrefixo,
  valor,
  crianca = false,
  somenteLeitura = false,
  onChange,
}: {
  idPrefixo: string;
  valor: CamposBebidasValor;
  crianca?: boolean;
  somenteLeitura?: boolean;
  onChange: (valor: CamposBebidasValor) => void;
}) {
  const { textos } = useIdioma();
  return (
    <div className="campos-bebidas">
      {crianca ? <p className="ajuda">{textos.criancaSemCerveja}</p> : (
        <label className="opcao" htmlFor={`${idPrefixo}-cerveja`}>
          <input
            id={`${idPrefixo}-cerveja`}
            type="checkbox"
            checked={valor.cerveja}
            disabled={somenteLeitura}
            onChange={(evento) => onChange({ ...valor, cerveja: evento.target.checked })}
          />
          <span>{textos.cerveja}</span>
        </label>
      )}
      <label className="opcao" htmlFor={`${idPrefixo}-refrigerante`}>
        <input
          id={`${idPrefixo}-refrigerante`}
          type="checkbox"
          checked={valor.refrigerante}
          disabled={somenteLeitura}
          onChange={(evento) => onChange({ ...valor, refrigerante: evento.target.checked })}
        />
        <span>{textos.refrigerante}</span>
      </label>
      <label className="opcao" htmlFor={`${idPrefixo}-agua`}>
        <input
          id={`${idPrefixo}-agua`}
          type="checkbox"
          checked={valor.agua}
          disabled={somenteLeitura}
          onChange={(evento) => onChange({ ...valor, agua: evento.target.checked })}
        />
        <span>{textos.agua}</span>
      </label>
      <div className="campo">
        <label htmlFor={`${idPrefixo}-outra`}>{textos.outraBebida}</label>
        <input
          id={`${idPrefixo}-outra`}
          type="text"
          maxLength={LIMITE_OUTRA_BEBIDA}
          value={valor.outra}
          disabled={somenteLeitura}
          onChange={(evento) => onChange({ ...valor, outra: evento.target.value })}
        />
      </div>
    </div>
  );
}
