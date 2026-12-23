export type PerfilPresenca = "adulto" | "crianca";

export type DadosPresenca = {
  perfil: PerfilPresenca;
  comeCarne: boolean;
  acompanhantesAdultos: number;
  acompanhantesCriancas: number;
  acompanhantesSemCarne: number;
};

export const PRESENCA_PADRAO: DadosPresenca = {
  perfil: "adulto",
  comeCarne: true,
  acompanhantesAdultos: 0,
  acompanhantesCriancas: 0,
  acompanhantesSemCarne: 0,
};

function inteiro(valor: unknown, maximo: number): number | null {
  const numero = typeof valor === "string" && valor.trim() !== "" ? Number(valor) : valor;
  if (typeof numero !== "number" || !Number.isFinite(numero)) return null;
  const inteiroValor = Math.floor(numero);
  if (inteiroValor < 0 || inteiroValor > maximo) return null;
  return inteiroValor;
}

export function lerDadosPresenca(corpo: unknown): DadosPresenca | { erro: string } {
  if (typeof corpo !== "object" || corpo === null) {
    return { erro: "Envie os dados da presença." };
  }
  const dados = corpo as Record<string, unknown>;
  const perfil = dados.perfil === "crianca" ? "crianca" : dados.perfil === "adulto" || dados.perfil == null ? "adulto" : null;
  if (!perfil) return { erro: "Informe se a pessoa é adulta ou criança." };

  const comeCarne = dados.comeCarne == null ? true : dados.comeCarne === true;
  if (dados.comeCarne != null && typeof dados.comeCarne !== "boolean") {
    return { erro: "Informe se a pessoa come carne." };
  }

  const acompanhantesAdultos = inteiro(dados.acompanhantesAdultos ?? 0, 20);
  const acompanhantesCriancas = inteiro(dados.acompanhantesCriancas ?? 0, 20);
  const acompanhantesSemCarne = inteiro(dados.acompanhantesSemCarne ?? 0, 40);
  if (acompanhantesAdultos == null || acompanhantesCriancas == null || acompanhantesSemCarne == null) {
    return { erro: "Acompanhantes precisam ser números de 0 a 20." };
  }
  if (acompanhantesSemCarne > acompanhantesAdultos + acompanhantesCriancas) {
    return { erro: "Quem não come carne não pode passar do número de acompanhantes." };
  }

  return {
    perfil,
    comeCarne,
    acompanhantesAdultos,
    acompanhantesCriancas,
    acompanhantesSemCarne,
  };
}

export function textoDaPresenca(pessoa: {
  perfil: PerfilPresenca;
  comeCarne: boolean;
  acompanhantesAdultos: number;
  acompanhantesCriancas: number;
}): string {
  const partes: string[] = [];
  if (pessoa.perfil === "crianca") partes.push("criança");
  if (!pessoa.comeCarne) partes.push("sem carne");
  const acompanhantes = pessoa.acompanhantesAdultos + pessoa.acompanhantesCriancas;
  if (acompanhantes === 1) partes.push("+1 acompanhante");
  if (acompanhantes > 1) partes.push(`+${acompanhantes} acompanhantes`);
  return partes.join(" · ");
}
