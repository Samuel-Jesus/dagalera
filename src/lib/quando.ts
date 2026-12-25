import { mesCurto } from "@/lib/textos";
import type { Idioma } from "@/lib/idioma";

export type DadosQuando = {
  data: string | null;
  hora: string | null;
  local: string | null;
};

export function normalizarData(valor: string): string | null {
  const texto = valor.trim();
  if (!texto) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return null;
  const [ano, mes, dia] = texto.split("-").map(Number);
  const data = new Date(Date.UTC(ano, mes - 1, dia));
  if (data.getUTCFullYear() !== ano || data.getUTCMonth() !== mes - 1 || data.getUTCDate() !== dia) {
    return null;
  }
  return texto;
}

export function normalizarHora(valor: string): string | null {
  const texto = valor.trim();
  if (!texto) return null;
  const partes = /^(\d{2}):(\d{2})(?::\d{2})?$/.exec(texto);
  if (!partes) return null;
  const hora = Number(partes[1]);
  const minuto = Number(partes[2]);
  if (hora > 23 || minuto > 59) return null;
  return `${partes[1]}:${partes[2]}`;
}

export function normalizarLocal(valor: string): string | null {
  const texto = valor.trim().replace(/\s+/g, " ");
  if (!texto) return null;
  if (texto.length > 120) return null;
  return texto;
}

export function lerDadosQuando(corpo: unknown): { ok: true; dados: DadosQuando } | { ok: false; erro: string } {
  const bruto = typeof corpo === "object" && corpo !== null ? (corpo as Record<string, unknown>) : {};
  const dataBruta = typeof bruto.data === "string" ? bruto.data : "";
  const horaBruta = typeof bruto.hora === "string" ? bruto.hora : "";
  const localBruto = typeof bruto.local === "string" ? bruto.local : "";

  if (dataBruta.trim() && !normalizarData(dataBruta)) {
    return { ok: false, erro: "Informe uma data válida." };
  }
  if (horaBruta.trim() && !normalizarHora(horaBruta)) {
    return { ok: false, erro: "Informe um horário válido." };
  }
  if (localBruto.trim() && !normalizarLocal(localBruto)) {
    return { ok: false, erro: "O local precisa ter até 120 caracteres." };
  }

  return {
    ok: true,
    dados: {
      data: normalizarData(dataBruta),
      hora: normalizarHora(horaBruta),
      local: normalizarLocal(localBruto),
    },
  };
}

export function textoData(data: string | null): string {
  if (!data) return "";
  const [ano, mes, dia] = data.split("-");
  if (!ano || !mes || !dia) return data;
  return `${dia}/${mes}/${ano}`;
}

export function partesData(
  data: string | null,
  idioma: Idioma = "pt",
): { dia: string; mes: string; ano: string } | null {
  if (!data) return null;
  const [ano, mes, dia] = data.split("-");
  const indice = Number(mes) - 1;
  const mesTexto = mesCurto(indice, idioma);
  if (!ano || !dia || !mesTexto) return null;
  return { dia, mes: mesTexto, ano };
}

export function textoQuandoLocal(dados: DadosQuando, idioma: Idioma = "pt"): string {
  const partes = [
    dados.data ? textoData(dados.data) : "",
    dados.hora ? (idioma === "en" ? `at ${dados.hora}` : `às ${dados.hora}`) : "",
    dados.local ?? "",
  ].filter(Boolean);
  return partes.join(" · ");
}

export function textoDataHora(dados: DadosQuando, idioma: Idioma = "pt"): string {
  const partes = [
    dados.data ? textoData(dados.data) : "",
    dados.hora ? (idioma === "en" ? `at ${dados.hora}` : `às ${dados.hora}`) : "",
  ].filter(Boolean);
  return partes.join(" · ");
}
