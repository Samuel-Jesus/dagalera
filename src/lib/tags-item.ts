export const TAG_CHURRASCO = "Churrasco";
export const LIMITE_TAGS = 6;
export const LIMITE_TAG = 24;

export function normalizarTag(valor: string): string | null {
  const tag = valor.replace(/\s+/g, " ").trim();
  if (tag.length < 1 || tag.length > LIMITE_TAG) return null;
  if (tag.toLocaleLowerCase("pt-BR") === TAG_CHURRASCO.toLocaleLowerCase("pt-BR")) {
    return TAG_CHURRASCO;
  }
  return tag;
}

export function mesmaTag(a: string, b: string): boolean {
  return a.toLocaleLowerCase("pt-BR") === b.toLocaleLowerCase("pt-BR");
}

export function normalizarTags(bruto: unknown): string[] {
  if (!Array.isArray(bruto)) return [];
  const tags: string[] = [];
  for (const item of bruto) {
    if (typeof item !== "string") continue;
    const tag = normalizarTag(item);
    if (!tag || tags.some((atual) => mesmaTag(atual, tag))) continue;
    tags.push(tag);
    if (tags.length >= LIMITE_TAGS) break;
  }
  return tags;
}

export function lerTagsSalvas(valor: unknown): string[] {
  if (Array.isArray(valor)) return normalizarTags(valor);
  if (typeof valor !== "string" || valor.trim() === "") return [];
  try {
    return normalizarTags(JSON.parse(valor));
  } catch {
    return [];
  }
}

export function tagsParaSalvar(tags: string[]): string {
  return JSON.stringify(normalizarTags(tags));
}

export function mesclarTag(tags: string[], tag: string): string[] {
  const extra = normalizarTag(tag);
  if (!extra) return normalizarTags(tags);
  return normalizarTags([...tags, extra]);
}

export function tagsDoCorpo(corpo: unknown): string[] | null {
  if (typeof corpo !== "object" || corpo === null || !("tags" in corpo)) return [];
  const bruto = (corpo as { tags: unknown }).tags;
  if (bruto == null) return [];
  if (!Array.isArray(bruto)) return null;
  if (bruto.length > LIMITE_TAGS) return null;
  const tags: string[] = [];
  for (const item of bruto) {
    if (typeof item !== "string") return null;
    const tag = normalizarTag(item);
    if (!tag) return null;
    if (!tags.some((atual) => mesmaTag(atual, tag))) tags.push(tag);
  }
  return tags;
}

export function tagsDaLista(itens: { tags: string[] }[]): string[] {
  const tags: string[] = [];
  for (const item of itens) {
    for (const tag of item.tags ?? []) {
      if (!tags.some((atual) => mesmaTag(atual, tag))) tags.push(tag);
    }
  }
  return tags.sort((a, b) => {
    if (mesmaTag(a, TAG_CHURRASCO)) return -1;
    if (mesmaTag(b, TAG_CHURRASCO)) return 1;
    return a.localeCompare(b, "pt-BR");
  });
}
