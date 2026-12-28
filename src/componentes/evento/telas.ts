import type { NomeIconeClay } from "@/componentes/icone-clay";
import type { Idioma } from "@/lib/idioma";
import { textosDe } from "@/lib/textos";
import type { ItemPublico, TarefaPublica } from "@/lib/tipos";

export type TelaEvento =
  | "inicio"
  | "pessoas"
  | "churrasco"
  | "compras"
  | "tarefas"
  | "brincadeiras"
  | "mais"
  | "compartilhar"
  | "ajustes"
  | "mensagens"
  | "eu";

export type AcaoGestao = "encerrar" | "cancelar" | "deletar" | "reabrir" | null;

export const TELAS_EVENTO: TelaEvento[] = [
  "inicio",
  "pessoas",
  "churrasco",
  "compras",
  "tarefas",
  "brincadeiras",
  "mais",
  "compartilhar",
  "ajustes",
  "mensagens",
  "eu",
];

export const ABAS_APP: { id: TelaEvento; rotulo: string; icone: NomeIconeClay }[] = [
  { id: "inicio", rotulo: "Início", icone: "inicio" },
  { id: "pessoas", rotulo: "Pessoas", icone: "pessoas" },
  { id: "mais", rotulo: "Mais", icone: "mais" },
  { id: "compras", rotulo: "Compras", icone: "compras" },
  { id: "tarefas", rotulo: "Tarefas", icone: "tarefas" },
];

export function telaDoHash(hash: string): TelaEvento {
  const valor = hash.replace(/^#/, "") as TelaEvento;
  if (valor === "churrasco") return "compras";
  if ((valor as string) === "pix") return "pessoas";
  return TELAS_EVENTO.includes(valor) ? valor : "inicio";
}

export function abaDaTela(tela: TelaEvento): TelaEvento {
  if (tela === "churrasco") return "compras";
  if (
    tela === "brincadeiras" ||
    tela === "compartilhar" ||
    tela === "ajustes" ||
    tela === "mensagens" ||
    tela === "eu"
  ) {
    return "mais";
  }
  return tela;
}

export function telaPermitida(
  tela: TelaEvento,
  areas: { pessoas: boolean; compras: boolean; tarefas: boolean; brincadeiras: boolean },
): boolean {
  if (tela === "pessoas") return areas.pessoas;
  if (tela === "compras" || tela === "churrasco") return areas.compras;
  if (tela === "tarefas") return areas.tarefas;
  if (tela === "brincadeiras") return areas.brincadeiras;
  return true;
}

export function telaComVoltar(tela: TelaEvento): boolean {
  return abaDaTela(tela) === "mais" && tela !== "mais";
}

export function pesoTarefa(tarefa: TarefaPublica): number {
  if (!tarefa.feita && tarefa.responsaveis.length === 0) return 0;
  if (tarefa.feita) return 2;
  return 1;
}

export function pesoItem(item: ItemPublico): number {
  if (!item.compraFeita && item.compradores.length === 0) return 0;
  if (item.compraFeita) return 2;
  return 1;
}

export function textoContagem(total: number, singular: string, plural: string): string {
  return `${total} ${total === 1 ? singular : plural}`;
}

export function textoQuandoNotificacao(iso: string, idioma: Idioma = "pt"): string {
  const textos = textosDe(idioma);
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return "";
  const minutos = Math.max(0, Math.round((Date.now() - data.getTime()) / 60000));
  if (minutos < 1) return textos.agora;
  if (minutos < 60) return textos.haMin(minutos);
  const horas = Math.round(minutos / 60);
  if (horas < 24) return textos.haHora(horas);
  if (horas < 48) return textos.ontem;
  return data.toLocaleDateString(idioma === "en" ? "en-US" : "pt-BR");
}
