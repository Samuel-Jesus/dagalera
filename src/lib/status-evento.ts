export type StatusEvento = "planejando" | "acontecendo" | "finalizado" | "cancelado";

export const STATUS_EVENTO: StatusEvento[] = ["planejando", "acontecendo", "finalizado", "cancelado"];

export function statusEventoDe(valor: unknown): StatusEvento {
  if (valor === "acontecendo" || valor === "finalizado" || valor === "cancelado") return valor;
  return "planejando";
}

export function statusEventoValido(valor: unknown): valor is StatusEvento {
  return valor === "planejando" || valor === "acontecendo" || valor === "finalizado" || valor === "cancelado";
}

export function textoStatusEvento(status: StatusEvento): string {
  if (status === "acontecendo") return "Acontecendo";
  if (status === "finalizado") return "Finalizado";
  if (status === "cancelado") return "Cancelado";
  return "Planejando";
}

export function eventoAceitaMudanca(status: StatusEvento): boolean {
  return status === "planejando" || status === "acontecendo";
}

export function textoEventoFechado(status: StatusEvento): string {
  if (status === "cancelado") return "Este evento foi cancelado.";
  if (status === "finalizado") return "Este evento foi encerrado.";
  return "Este evento não aceita mais mudanças.";
}

export function textoAvisoStatus(status: StatusEvento): string {
  if (status === "acontecendo") return "O evento está acontecendo.";
  if (status === "finalizado") return "O evento foi encerrado.";
  if (status === "cancelado") return "O evento foi cancelado.";
  return "O evento voltou para planejamento.";
}

export function pesoStatusEvento(status: StatusEvento): number {
  if (status === "acontecendo") return 0;
  if (status === "planejando") return 1;
  if (status === "finalizado") return 2;
  return 3;
}
