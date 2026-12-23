export function mascaraDinheiro(valor: string | number): string {
  if (typeof valor === "number") {
    if (!Number.isFinite(valor)) return "";
    return valor.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  const digitos = valor.replace(/\D/g, "").slice(0, 9);
  if (!digitos) return "";
  return (Number(digitos) / 100).toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function dinheiroDaMascara(valor: string): number {
  const digitos = valor.replace(/\D/g, "");
  if (!digitos) return 0;
  return Number(digitos) / 100;
}
