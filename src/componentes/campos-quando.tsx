"use client";

import { useIdioma } from "@/componentes/provedor-idioma";

export type CamposQuandoValor = {
  data: string;
  hora: string;
  local: string;
};

export const CAMPOS_QUANDO_VAZIOS: CamposQuandoValor = {
  data: "",
  hora: "",
  local: "",
};

export function CamposQuando({
  idPrefixo,
  valor,
  onChange,
}: {
  idPrefixo: string;
  valor: CamposQuandoValor;
  onChange: (valor: CamposQuandoValor) => void;
}) {
  const { textos } = useIdioma();
  return (
    <div className="campos-quando">
      <div className="campo">
        <label htmlFor={`${idPrefixo}-data`}>{textos.data}</label>
        <input
          id={`${idPrefixo}-data`}
          type="date"
          value={valor.data}
          onChange={(evento) => onChange({ ...valor, data: evento.target.value })}
        />
      </div>
      <div className="campo">
        <label htmlFor={`${idPrefixo}-hora`}>{textos.horario}</label>
        <input
          id={`${idPrefixo}-hora`}
          type="time"
          value={valor.hora}
          onChange={(evento) => onChange({ ...valor, hora: evento.target.value })}
        />
      </div>
      <div className="campo">
        <label htmlFor={`${idPrefixo}-local`}>{textos.local}</label>
        <input
          id={`${idPrefixo}-local`}
          type="text"
          autoComplete="street-address"
          autoCapitalize="sentences"
          value={valor.local}
          onChange={(evento) => onChange({ ...valor, local: evento.target.value })}
          maxLength={120}
          placeholder={textos.localPlaceholder}
        />
      </div>
    </div>
  );
}
