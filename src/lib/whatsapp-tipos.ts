export const TONS_WHATSAPP = ["rustico", "brincadeira", "cordial"] as const;
export type TomWhatsapp = (typeof TONS_WHATSAPP)[number];

export const TIPOS_WHATSAPP = [
  "pagamento",
  "tarefas",
  "prazo",
  "quando",
  "confirmacao",
  "gastos",
] as const;
export type TipoWhatsapp = (typeof TIPOS_WHATSAPP)[number];

export type ContagemWhatsapp = Record<TipoWhatsapp, number>;

export function tomWhatsappDe(valor: unknown): TomWhatsapp {
  if (valor === "rustico" || valor === "brincadeira" || valor === "cordial") return valor;
  return "cordial";
}

export function tomWhatsappValido(valor: unknown): valor is TomWhatsapp {
  return valor === "rustico" || valor === "brincadeira" || valor === "cordial";
}

export function tipoWhatsappValido(valor: unknown): valor is TipoWhatsapp {
  return TIPOS_WHATSAPP.includes(valor as TipoWhatsapp);
}

export function textoTomWhatsapp(tom: TomWhatsapp): string {
  if (tom === "rustico") return "Rústico";
  if (tom === "brincadeira") return "Brincadeira";
  return "Cordial";
}

export function textoTipoWhatsapp(tipo: TipoWhatsapp): string {
  if (tipo === "pagamento") return "Cobrar quem ainda não pagou";
  if (tipo === "tarefas") return "Avisar tarefas ainda sem preenchimento";
  if (tipo === "prazo") return "Avisar tarefas com limite de data";
  if (tipo === "quando") return "Lembrar data e local";
  if (tipo === "confirmacao") return "Cobrar confirmação de quem foi adicionado";
  return "Enviar resumo de gastos";
}

export function rotuloTipoWhatsapp(tipo: string): string {
  if (tipoWhatsappValido(tipo)) {
    if (tipo === "pagamento") return "Cobrança de pagamento";
    if (tipo === "tarefas") return "Tarefa sem preenchimento";
    if (tipo === "prazo") return "Tarefa com limite de data";
    if (tipo === "quando") return "Lembrete de data e local";
    if (tipo === "confirmacao") return "Cobrança de confirmação";
    return "Resumo de gastos";
  }
  return "Mensagem de WhatsApp";
}
