import { mascaraTelefone, normalizarTelefoneBrasileiro } from "@/lib/telefone";

export type TipoChavePix = "cpf" | "cnpj" | "email" | "telefone" | "aleatoria";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function soDigitos(valor: string): string {
  return valor.replace(/\D/g, "");
}

function todosIguais(digitos: string): boolean {
  return /^(\d)\1+$/.test(digitos);
}

function cpfValido(digitos: string): boolean {
  if (digitos.length !== 11 || todosIguais(digitos)) return false;
  const nums = digitos.split("").map(Number);
  const dv = (base: number) => {
    const soma = nums.slice(0, base).reduce((acc, n, i) => acc + n * (base + 1 - i), 0);
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };
  return dv(9) === nums[9] && dv(10) === nums[10];
}

function telefoneDaChave(valor: string): string | null {
  return normalizarTelefoneBrasileiro(valor);
}

function uuidHex(valor: string): string {
  return valor.replace(/[^0-9a-f]/gi, "").toLowerCase();
}

function uuidCanonico(valor: string): string | null {
  const limpo = valor.trim();
  const hex = uuidHex(limpo);
  if (hex.length !== 32) return null;
  if (!UUID.test(limpo) && !/^[0-9a-f]{32}$/i.test(limpo.replace(/\s/g, ""))) return null;
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function pareceUuidParcial(valor: string): boolean {
  const limpo = valor.trim();
  if (!limpo || limpo.includes("@")) return false;
  if (!/^[0-9a-f-]+$/i.test(limpo)) return false;
  return limpo.includes("-") || /[a-f]/i.test(limpo);
}

function mascaraCpf(digitos: string): string {
  const d = digitos.slice(0, 11);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

function mascaraCnpj(digitos: string): string {
  const d = digitos.slice(0, 14);
  if (d.length <= 2) return d;
  if (d.length <= 5) return `${d.slice(0, 2)}.${d.slice(2)}`;
  if (d.length <= 8) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5)}`;
  if (d.length <= 12) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8)}`;
  return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8, 12)}-${d.slice(12)}`;
}

function mascaraUuid(valor: string): string {
  const hex = uuidHex(valor).slice(0, 32);
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20, 32)]
    .filter((parte) => parte.length > 0)
    .join("-");
}

function mascaraCelularPix(digitos: string): string {
  const d = digitos.slice(0, 11);
  if (d.length === 0) return "";
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

function mascaraTelefonePix(valor: string): string {
  const limpo = valor.trim();
  let digitos = soDigitos(limpo);
  const comPais = limpo.startsWith("+") || (digitos.startsWith("55") && digitos.length > 11);
  if (comPais && digitos.startsWith("55")) digitos = digitos.slice(2);
  const local = digitos[2] === "9" || digitos.length === 11 ? mascaraCelularPix(digitos) : mascaraTelefone(digitos);
  if (!comPais) return local;
  return local ? `+55 ${local}` : "+55";
}

function tipoPorDigitos(valor: string, digitos: string): TipoChavePix | null {
  const limpo = valor.trim();
  if (limpo.startsWith("+")) return "telefone";
  if (digitos.startsWith("55") && (digitos.length === 12 || digitos.length === 13) && telefoneDaChave(limpo)) {
    return "telefone";
  }
  if (digitos.length === 14) return "cnpj";
  if (digitos.length === 11) {
    const cpf = cpfValido(digitos);
    const telefone = Boolean(telefoneDaChave(digitos));
    if (telefone && !cpf) return "telefone";
    return "cpf";
  }
  if (digitos.length === 10 && telefoneDaChave(digitos)) return "telefone";
  if (/[()]/.test(limpo)) return "telefone";
  return null;
}

export function tipoDaChavePix(valor: string): TipoChavePix | null {
  const limpo = valor.replace(/\s+/g, " ").trim();
  if (!limpo) return null;
  if (limpo.includes("@") || EMAIL.test(limpo)) return "email";
  if (uuidCanonico(limpo)) return "aleatoria";
  if (pareceUuidParcial(limpo)) return "aleatoria";
  if (/[a-z]/i.test(limpo)) return "email";
  const digitos = soDigitos(limpo);
  if (!digitos) return null;
  return tipoPorDigitos(limpo, digitos);
}

export function mascaraChavePix(valor: string): string {
  if (valor === "") return "";
  const tipo = tipoDaChavePix(valor);
  if (tipo === "email") return valor.replace(/^\s+/, "");
  if (tipo === "aleatoria" || pareceUuidParcial(valor)) return mascaraUuid(valor);
  const limpo = valor.trimStart();
  const digitos = soDigitos(limpo);
  if (!digitos) return valor;
  if (limpo.startsWith("+") || (digitos.startsWith("55") && digitos.length > 11)) {
    return mascaraTelefonePix(limpo);
  }
  if (digitos.length === 11) {
    return tipoPorDigitos(limpo, digitos) === "telefone" ? mascaraTelefonePix(limpo) : mascaraCpf(digitos);
  }
  if (tipo === "cnpj" || digitos.length > 11) return mascaraCnpj(digitos);
  if (tipo === "telefone" || /[()]/.test(limpo)) {
    return mascaraTelefonePix(limpo);
  }
  if (digitos.length === 10 && telefoneDaChave(digitos) && !limpo.includes(".")) {
    return mascaraTelefonePix(limpo);
  }
  if (/^[\d.\-\s()+]*$/.test(limpo)) {
    return digitos.length <= 11 ? mascaraCpf(digitos) : mascaraCnpj(digitos);
  }
  return valor;
}

export function formatarChavePix(valor: string): string {
  const tipo = tipoDaChavePix(valor);
  if (!tipo) return valor.trim();
  if (tipo === "email") return valor.trim();
  if (tipo === "aleatoria") return uuidCanonico(valor) ?? mascaraUuid(valor);
  if (tipo === "cpf") return mascaraCpf(soDigitos(valor));
  if (tipo === "cnpj") return mascaraCnpj(soDigitos(valor));
  const telefone = telefoneDaChave(valor);
  return telefone ? mascaraTelefone(telefone) : mascaraTelefonePix(valor);
}

export function chavePixParaCopiar(valor: string): string {
  const tipo = tipoDaChavePix(valor);
  if (!tipo) return valor.trim();
  if (tipo === "email") return valor.trim();
  if (tipo === "aleatoria") return uuidCanonico(valor) ?? valor.trim();
  if (tipo === "cpf" || tipo === "cnpj") return soDigitos(valor);
  const telefone = telefoneDaChave(valor);
  return telefone ? `+55${telefone}` : valor.trim();
}

export function normalizarChavePix(valor: string): string | null {
  const chave = valor.replace(/\s+/g, " ").trim();
  if (chave.length < 1 || chave.length > 140) return null;
  const tipo = tipoDaChavePix(chave);
  if (tipo === "email") return chave;
  if (tipo === "aleatoria") return uuidCanonico(chave) ?? chave;
  if (tipo === "cpf" || tipo === "cnpj") return soDigitos(chave);
  if (tipo === "telefone") {
    const telefone = telefoneDaChave(chave);
    return telefone ? `+55${telefone}` : chave;
  }
  return chave;
}
