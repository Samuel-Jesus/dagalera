"use client";

import { mascaraTelefone } from "@/lib/telefone";

export function CampoTelefone({
  id,
  label,
  valor,
  onChange,
  obrigatorio = true,
}: {
  id: string;
  label: string;
  valor: string;
  onChange: (valor: string) => void;
  obrigatorio?: boolean;
}) {
  return (
    <div className="campo">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="(11) 98765-4321"
        value={valor}
        onChange={(evento) => onChange(mascaraTelefone(evento.target.value))}
        required={obrigatorio}
        maxLength={16}
      />
    </div>
  );
}
