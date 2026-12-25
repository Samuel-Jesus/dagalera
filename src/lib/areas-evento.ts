import { NOME_PRECO, PRECOS_PADRAO, type PrecosChurrasco } from "@/lib/churrasco";

export type AreasEvento = {
  pessoas: boolean;
  compras: boolean;
  tarefas: boolean;
  brincadeiras: boolean;
  churrasco: boolean;
};

export const AREAS_TODAS: AreasEvento = {
  pessoas: true,
  compras: true,
  tarefas: true,
  brincadeiras: true,
  churrasco: true,
};

export const AREAS_RAPIDAS: AreasEvento = {
  pessoas: true,
  compras: false,
  tarefas: false,
  brincadeiras: false,
  churrasco: false,
};

export const ITENS_CHURRASCO = Object.keys(NOME_PRECO) as (keyof PrecosChurrasco)[];

export const ITENS_CHURRASCO_INICIAIS: (keyof PrecosChurrasco)[] = [
  "carneBovinaKg",
  "linguicaKg",
  "frangoKg",
  "carneSuinaKg",
];

export function areasDe(evento: {
  area_pessoas?: boolean | null;
  area_compras?: boolean | null;
  area_tarefas?: boolean | null;
  area_brincadeiras?: boolean | null;
  area_churrasco?: boolean | null;
}): AreasEvento {
  return normalizarAreas({
    pessoas: evento.area_pessoas !== false,
    compras: evento.area_compras !== false,
    tarefas: evento.area_tarefas !== false,
    brincadeiras: evento.area_brincadeiras !== false,
    churrasco: evento.area_churrasco !== false,
  });
}

export function normalizarAreas(areas: AreasEvento): AreasEvento {
  const churrasco = Boolean(areas.churrasco);
  return {
    pessoas: Boolean(areas.pessoas),
    compras: Boolean(areas.compras) || churrasco,
    tarefas: Boolean(areas.tarefas),
    brincadeiras: Boolean(areas.brincadeiras),
    churrasco,
  };
}

export function areasDoCorpo(corpo: unknown): AreasEvento | null {
  if (typeof corpo !== "object" || corpo === null || !("areas" in corpo)) return null;
  const bruto = (corpo as { areas?: unknown }).areas;
  if (typeof bruto !== "object" || bruto === null) return null;
  const areas = bruto as Record<string, unknown>;
  return normalizarAreas({
    pessoas: areas.pessoas === true,
    compras: areas.compras === true,
    tarefas: areas.tarefas === true,
    brincadeiras: areas.brincadeiras === true,
    churrasco: areas.churrasco === true,
  });
}

export function temAlgumaArea(areas: AreasEvento): boolean {
  return areas.pessoas || areas.compras || areas.tarefas || areas.brincadeiras || areas.churrasco;
}

export function itensChurrascoDoCorpo(corpo: unknown): (keyof PrecosChurrasco)[] {
  if (typeof corpo !== "object" || corpo === null || !("churrascoItens" in corpo)) return [];
  const bruto = (corpo as { churrascoItens?: unknown }).churrascoItens;
  if (!Array.isArray(bruto)) return [];
  const vistos = new Set<keyof PrecosChurrasco>();
  for (const item of bruto) {
    if (typeof item === "string" && item in PRECOS_PADRAO) {
      vistos.add(item as keyof PrecosChurrasco);
    }
  }
  return ITENS_CHURRASCO.filter((chave) => vistos.has(chave));
}

export function pessoasChurrascoDoCorpo(corpo: unknown): number | null {
  if (typeof corpo !== "object" || corpo === null || !("churrascoPessoas" in corpo)) return null;
  const bruto = (corpo as { churrascoPessoas?: unknown }).churrascoPessoas;
  if (bruto == null || bruto === "") return null;
  const numero = typeof bruto === "number" ? bruto : Number(bruto);
  if (!Number.isFinite(numero)) return null;
  const pessoas = Math.floor(numero);
  if (pessoas < 1 || pessoas > 300) return null;
  return pessoas;
}

export function nomeItemChurrasco(chave: keyof PrecosChurrasco): string {
  return NOME_PRECO[chave];
}
