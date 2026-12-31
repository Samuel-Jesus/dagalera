export type DadosBebidas = {
  marcadas: boolean;
  cerveja: boolean;
  refrigerante: boolean;
  agua: boolean;
  outra: string | null;
};

export const BEBIDAS_VAZIAS: DadosBebidas = {
  marcadas: false,
  cerveja: false,
  refrigerante: false,
  agua: false,
  outra: null,
};

export const LIMITE_OUTRA_BEBIDA = 40;

export function outraBebidaDe(valor: unknown): string | null {
  if (typeof valor !== "string") return null;
  const texto = valor.trim().replace(/\s+/g, " ");
  if (!texto) return null;
  return texto.slice(0, LIMITE_OUTRA_BEBIDA);
}

export function bebidasDeLinha(linha: {
  bebidas_marcadas?: boolean | null;
  bebe_cerveja?: boolean | null;
  bebe_refrigerante?: boolean | null;
  bebe_agua?: boolean | null;
  outra_bebida?: string | null;
}): DadosBebidas {
  return {
    marcadas: Boolean(linha.bebidas_marcadas),
    cerveja: Boolean(linha.bebe_cerveja),
    refrigerante: Boolean(linha.bebe_refrigerante),
    agua: Boolean(linha.bebe_agua),
    outra: outraBebidaDe(linha.outra_bebida ?? ""),
  };
}

export function lerDadosBebidas(corpo: unknown): DadosBebidas | { erro: string } {
  if (typeof corpo !== "object" || corpo === null) {
    return { erro: "Envie as bebidas." };
  }
  const bruto = corpo as {
    cerveja?: unknown;
    refrigerante?: unknown;
    agua?: unknown;
    outra?: unknown;
  };
  if (
    typeof bruto.cerveja !== "boolean" ||
    typeof bruto.refrigerante !== "boolean" ||
    typeof bruto.agua !== "boolean"
  ) {
    return { erro: "Marque cerveja, refrigerante e água, ou deixe desmarcado." };
  }
  if (bruto.outra != null && typeof bruto.outra !== "string") {
    return { erro: "A outra bebida precisa ser um texto curto." };
  }
  const outraBruta = typeof bruto.outra === "string" ? bruto.outra.trim() : "";
  if (outraBruta.length > LIMITE_OUTRA_BEBIDA) {
    return { erro: "A outra bebida pode ter até 40 caracteres." };
  }
  return {
    marcadas: true,
    cerveja: bruto.cerveja,
    refrigerante: bruto.refrigerante,
    agua: bruto.agua,
    outra: outraBebidaDe(outraBruta),
  };
}

export function bebidasParaGravar(bebidas: DadosBebidas, crianca = false): DadosBebidas {
  return {
    marcadas: true,
    cerveja: crianca ? false : bebidas.cerveja,
    refrigerante: bebidas.refrigerante,
    agua: bebidas.agua,
    outra: bebidas.outra,
  };
}
