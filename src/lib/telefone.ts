/**
 * Normaliza um telefone brasileiro para DDD + número (10 ou 11 dígitos).
 * Aceita formatação, 55 opcional no início e zeros à esquerda de discagem.
 */
export function normalizarTelefoneBrasileiro(valor: string): string | null {
  let digitos = valor.replace(/\D/g, "");
  if (digitos.startsWith("0")) {
    digitos = digitos.replace(/^0+/, "");
  }
  if (digitos.startsWith("55") && (digitos.length === 12 || digitos.length === 13)) {
    digitos = digitos.slice(2);
  }
  if (digitos.length !== 10 && digitos.length !== 11) {
    return null;
  }
  const ddd = Number(digitos.slice(0, 2));
  if (ddd < 11 || ddd > 99) {
    return null;
  }
  const assinante = digitos.slice(2);
  if (digitos.length === 11 && assinante[0] !== "9") {
    return null;
  }
  if (digitos.length === 10) {
    const primeiro = assinante[0];
    if (primeiro < "2" || primeiro > "5") {
      return null;
    }
  }
  return digitos;
}

export function digitosTelefone(valor: string): string {
  let digitos = valor.replace(/\D/g, "");
  if (digitos.startsWith("55") && digitos.length >= 12) {
    digitos = digitos.slice(2);
  }
  if (digitos.startsWith("0")) {
    digitos = digitos.replace(/^0+/, "");
  }
  return digitos.slice(0, 11);
}

export function mascaraTelefone(valor: string): string {
  const digitos = digitosTelefone(valor);
  if (digitos.length === 0) return "";
  if (digitos.length <= 2) return `(${digitos}`;
  if (digitos.length <= 6) return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
  if (digitos.length <= 10) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
  }
  return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
}

export function normalizarNome(valor: string): string | null {
  const nome = valor.replace(/\s+/g, " ").trim();
  if (nome.length < 1 || nome.length > 80) {
    return null;
  }
  return nome;
}

export function normalizarTextoOpcional(valor: string, limite: number): string | null {
  const texto = valor.replace(/\s+/g, " ").trim();
  if (texto.length === 0) return null;
  if (texto.length > limite) return null;
  return texto;
}
