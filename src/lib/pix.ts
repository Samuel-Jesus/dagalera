export function normalizarChavePix(valor: string): string | null {
  const chave = valor.replace(/\s+/g, " ").trim();
  if (chave.length < 1 || chave.length > 140) return null;
  return chave;
}
