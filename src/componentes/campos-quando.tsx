"use client";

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
  return (
    <div className="campos-quando">
      <div className="campo">
        <label htmlFor={`${idPrefixo}-data`}>Data</label>
        <input
          id={`${idPrefixo}-data`}
          type="date"
          value={valor.data}
          onChange={(evento) => onChange({ ...valor, data: evento.target.value })}
        />
      </div>
      <div className="campo">
        <label htmlFor={`${idPrefixo}-hora`}>Horário</label>
        <input
          id={`${idPrefixo}-hora`}
          type="time"
          value={valor.hora}
          onChange={(evento) => onChange({ ...valor, hora: evento.target.value })}
        />
      </div>
      <div className="campo">
        <label htmlFor={`${idPrefixo}-local`}>Local</label>
        <input
          id={`${idPrefixo}-local`}
          type="text"
          autoComplete="street-address"
          autoCapitalize="sentences"
          value={valor.local}
          onChange={(evento) => onChange({ ...valor, local: evento.target.value })}
          maxLength={120}
          placeholder="Casa, sítio ou salão"
        />
      </div>
    </div>
  );
}
