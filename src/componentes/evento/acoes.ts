import type { EventoAberto } from "@/lib/tipos";

export type EnviarAcao = (
  url: string,
  metodo: string,
  corpo?: unknown,
) => Promise<(EventoAberto & { erro?: string }) | null>;

export type EnviarFormulario = (url: string, corpo: FormData) => Promise<EventoAberto | null>;
