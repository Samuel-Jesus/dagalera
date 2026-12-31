export type PrecosChurrasco = {
  carneBovinaKg: number;
  linguicaKg: number;
  frangoKg: number;
  carneSuinaKg: number;
  paoDeAlhoUn: number;
  farofaKg: number;
  vinagreteKg: number;
  cervejaLata: number;
  refrigerante2l: number;
  agua15l: number;
  carvao4kg: number;
  gelo5kg: number;
  salGrossoKg: number;
};

export type ItemCalculado = {
  chave: keyof PrecosChurrasco;
  grupo: "carnes" | "acompanhamentos" | "bebidas" | "apoio";
  nome: string;
  quantidade: number;
  quantidadeTexto: string;
  precoUnitario: number;
  precoRotulo: string;
  total: number;
};

export type ComposicaoChurrasco = {
  adultosCarne: number;
  adultosSemCarne: number;
  criancasCarne: number;
  criancasSemCarne: number;
};

export type OutraBebidaPedido = {
  nome: string;
  bebida: string;
};

export type ContagemBebidas = {
  pessoasCerveja: number;
  adultosRefri: number;
  criancasRefri: number;
  adultosAgua: number;
  criancasAgua: number;
  bebemCervejaQtd: number;
  bebemRefrigerante: number;
  bebemAgua: number;
  outras: OutraBebidaPedido[];
};

export type PessoaBebidaChurrasco = {
  nome: string;
  perfil: "adulto" | "crianca";
  acompanhantesAdultos: number;
  acompanhantesCriancas: number;
  bebidasMarcadas: boolean;
  bebeCerveja: boolean;
  bebeRefrigerante: boolean;
  bebeAgua: boolean;
  outraBebida: string | null;
};

export type PlanoChurrasco = {
  pessoasLista: number;
  pessoas: number;
  adultos: number;
  criancas: number;
  semCarne: number;
  bebemCerveja: number;
  bebemCervejaQtd: number;
  bebemRefrigerante: number;
  bebemAgua: number;
  outrasBebidas: OutraBebidaPedido[];
  precos: PrecosChurrasco;
  itens: ItemCalculado[];
  totalBebidas: number;
  totalGeral: number;
  totalPorPessoa: number;
  listaMontada: boolean;
  listaDesatualizada: boolean;
  itensMarcados: number;
  itensSemPreco: number;
};

export function totalDaComposicao(composicao: ComposicaoChurrasco): number {
  return (
    composicao.adultosCarne +
    composicao.adultosSemCarne +
    composicao.criancasCarne +
    composicao.criancasSemCarne
  );
}

export function composicaoDaLista(
  pessoas: {
    perfil: "adulto" | "crianca";
    comeCarne: boolean;
    acompanhantesAdultos: number;
    acompanhantesCriancas: number;
    acompanhantesSemCarne: number;
  }[],
): ComposicaoChurrasco {
  const composicao: ComposicaoChurrasco = {
    adultosCarne: 0,
    adultosSemCarne: 0,
    criancasCarne: 0,
    criancasSemCarne: 0,
  };

  for (const pessoa of pessoas) {
    if (pessoa.perfil === "crianca") {
      if (pessoa.comeCarne) composicao.criancasCarne += 1;
      else composicao.criancasSemCarne += 1;
    } else if (pessoa.comeCarne) {
      composicao.adultosCarne += 1;
    } else {
      composicao.adultosSemCarne += 1;
    }

    let semCarne = Math.max(0, Math.floor(pessoa.acompanhantesSemCarne));
    const adultos = Math.max(0, Math.floor(pessoa.acompanhantesAdultos));
    const criancas = Math.max(0, Math.floor(pessoa.acompanhantesCriancas));
    const adultosSem = Math.min(adultos, semCarne);
    semCarne -= adultosSem;
    const criancasSem = Math.min(criancas, semCarne);
    composicao.adultosSemCarne += adultosSem;
    composicao.adultosCarne += adultos - adultosSem;
    composicao.criancasSemCarne += criancasSem;
    composicao.criancasCarne += criancas - criancasSem;
  }

  return composicao;
}

export function assinaturaDoPlano(plano: Pick<PlanoChurrasco, "itens">): string {
  return plano.itens.map((item) => `${item.nome}:${item.quantidadeTexto}`).join("|");
}

export const PRECOS_PADRAO: PrecosChurrasco = {
  carneBovinaKg: 52,
  linguicaKg: 24,
  frangoKg: 16,
  carneSuinaKg: 22,
  paoDeAlhoUn: 2.5,
  farofaKg: 16,
  vinagreteKg: 12,
  cervejaLata: 4.5,
  refrigerante2l: 10,
  agua15l: 3.5,
  carvao4kg: 32,
  gelo5kg: 12,
  salGrossoKg: 5,
};

export const NOME_PRECO: Record<keyof PrecosChurrasco, string> = {
  carneBovinaKg: "Carne bovina",
  linguicaKg: "Linguiça",
  frangoKg: "Frango",
  carneSuinaKg: "Carne suína",
  paoDeAlhoUn: "Pão de alho",
  farofaKg: "Farofa",
  vinagreteKg: "Vinagrete",
  cervejaLata: "Cerveja lata 350 ml",
  refrigerante2l: "Refrigerante 2 L",
  agua15l: "Água 1,5 L",
  carvao4kg: "Carvão",
  gelo5kg: "Gelo",
  salGrossoKg: "Sal grosso",
};

export const ROTULO_PRECO: Record<keyof PrecosChurrasco, string> = {
  carneBovinaKg: "kg",
  linguicaKg: "kg",
  frangoKg: "kg",
  carneSuinaKg: "kg",
  paoDeAlhoUn: "unidade",
  farofaKg: "kg",
  vinagreteKg: "kg",
  cervejaLata: "lata",
  refrigerante2l: "garrafa 2 L",
  agua15l: "garrafa 1,5 L",
  carvao4kg: "saco 4 kg",
  gelo5kg: "saco 5 kg",
  salGrossoKg: "kg",
};

export function mesclarPrecos(bruto: unknown): PrecosChurrasco {
  const origem = typeof bruto === "object" && bruto !== null ? (bruto as Record<string, unknown>) : {};
  const precos = { ...PRECOS_PADRAO };
  for (const chave of Object.keys(PRECOS_PADRAO) as (keyof PrecosChurrasco)[]) {
    const valor = origem[chave];
    if (typeof valor === "number" && Number.isFinite(valor) && valor >= 0 && valor <= 9999) {
      precos[chave] = Math.round(valor * 100) / 100;
    }
  }
  return precos;
}

export function lerPrecosSalvos(texto: string | null): PrecosChurrasco {
  if (!texto) return { ...PRECOS_PADRAO };
  try {
    return mesclarPrecos(JSON.parse(texto) as unknown);
  } catch {
    return { ...PRECOS_PADRAO };
  }
}

function teto(valor: number, casas = 1): number {
  const fator = 10 ** casas;
  return Math.ceil(valor * fator - 1e-9) / fator;
}

export function contarBebidasDaLista(
  pessoas: PessoaBebidaChurrasco[],
  bebemCervejaPct: number,
  extrasAdultos = 0,
): ContagemBebidas {
  const pct = Math.min(100, Math.max(0, Math.floor(bebemCervejaPct)));
  let cervejaMarcada = 0;
  let adultosCervejaAbertos = Math.max(0, extrasAdultos);
  let adultosRefri = Math.max(0, extrasAdultos);
  let criancasRefri = 0;
  let adultosAgua = Math.max(0, extrasAdultos);
  let criancasAgua = 0;
  const outras: OutraBebidaPedido[] = [];

  for (const pessoa of pessoas) {
    const crianca = pessoa.perfil === "crianca";
    if (pessoa.outraBebida) {
      outras.push({ nome: pessoa.nome, bebida: pessoa.outraBebida });
    }

    if (pessoa.bebidasMarcadas) {
      if (!crianca && pessoa.bebeCerveja) cervejaMarcada += 1;
      if (pessoa.bebeRefrigerante) {
        if (crianca) criancasRefri += 1;
        else adultosRefri += 1;
      }
      if (pessoa.bebeAgua) {
        if (crianca) criancasAgua += 1;
        else adultosAgua += 1;
      }
    } else if (crianca) {
      criancasRefri += 1;
      criancasAgua += 1;
    } else {
      adultosCervejaAbertos += 1;
      adultosRefri += 1;
      adultosAgua += 1;
    }

    const adultosAcomp = Math.max(0, Math.floor(pessoa.acompanhantesAdultos));
    const criancasAcomp = Math.max(0, Math.floor(pessoa.acompanhantesCriancas));
    adultosCervejaAbertos += adultosAcomp;
    adultosRefri += adultosAcomp;
    adultosAgua += adultosAcomp;
    criancasRefri += criancasAcomp;
    criancasAgua += criancasAcomp;
  }

  const pessoasCerveja = cervejaMarcada + Math.ceil((adultosCervejaAbertos * pct) / 100);
  return {
    pessoasCerveja,
    adultosRefri,
    criancasRefri,
    adultosAgua,
    criancasAgua,
    bebemCervejaQtd: pessoasCerveja,
    bebemRefrigerante: adultosRefri + criancasRefri,
    bebemAgua: adultosAgua + criancasAgua,
    outras,
  };
}

function kg(valor: number): string {
  return `${valor.toLocaleString("pt-BR")} kg`;
}

function plural(valor: number, singular: string, varios: string): string {
  return `${valor} ${valor === 1 ? singular : varios}`;
}

function montarItem(
  chave: keyof PrecosChurrasco,
  grupo: ItemCalculado["grupo"],
  nome: string,
  quantidade: number,
  quantidadeTexto: string,
  precos: PrecosChurrasco,
): ItemCalculado {
  const precoUnitario = precos[chave];
  return {
    chave,
    grupo,
    nome,
    quantidade,
    quantidadeTexto,
    precoUnitario,
    precoRotulo: ROTULO_PRECO[chave],
    total: Math.round(quantidade * precoUnitario * 100) / 100,
  };
}

export function calcularChurrasco(entrada: {
  composicao: ComposicaoChurrasco;
  pessoas?: number | null;
  bebemCerveja?: number | null;
  precos?: PrecosChurrasco;
  listaMontada?: boolean;
  listaDesatualizada?: boolean;
  itensMarcados?: number;
  itensSemPreco?: number;
  bebidas?: ContagemBebidas | null;
}): PlanoChurrasco {
  const composicao = { ...entrada.composicao };
  const pessoasLista = totalDaComposicao(composicao);
  const pessoasPedidas = entrada.pessoas == null ? pessoasLista : Math.floor(entrada.pessoas);
  const extras = Math.max(0, Math.min(300, pessoasPedidas) - pessoasLista);
  composicao.adultosCarne += extras;

  const adultos = composicao.adultosCarne + composicao.adultosSemCarne;
  const criancas = composicao.criancasCarne + composicao.criancasSemCarne;
  const semCarne = composicao.adultosSemCarne + composicao.criancasSemCarne;
  const pessoas = adultos + criancas;
  const bebemCerveja = Math.min(100, Math.max(0, Math.floor(entrada.bebemCerveja ?? 70)));
  const precos = entrada.precos ?? { ...PRECOS_PADRAO };
  const listaMontada = Boolean(entrada.listaMontada);
  const listaDesatualizada = Boolean(entrada.listaDesatualizada);
  const itensMarcados = Math.max(0, Math.floor(entrada.itensMarcados ?? 0));
  const itensSemPreco = Math.max(0, Math.floor(entrada.itensSemPreco ?? 0));

  if (pessoas === 0) {
    return {
      pessoasLista,
      pessoas: 0,
      adultos: 0,
      criancas: 0,
      semCarne: 0,
      bebemCerveja,
      bebemCervejaQtd: 0,
      bebemRefrigerante: 0,
      bebemAgua: 0,
      outrasBebidas: [],
      precos,
      itens: [],
      totalBebidas: 0,
      totalGeral: 0,
      totalPorPessoa: 0,
      listaMontada,
      listaDesatualizada,
      itensMarcados,
      itensSemPreco,
    };
  }

  const comeCarne = composicao.adultosCarne + composicao.criancasCarne;
  const carneTotalKg = teto(composicao.adultosCarne * 0.4 + composicao.criancasCarne * 0.2);
  const bovinaKg = carneTotalKg > 0 ? teto(carneTotalKg * 0.5) : 0;
  const linguicaKg = carneTotalKg > 0 ? teto(carneTotalKg * 0.2) : 0;
  const frangoKg = carneTotalKg > 0 ? teto(carneTotalKg * 0.2) : 0;
  const suinaKg = carneTotalKg > 0 ? teto(carneTotalKg * 0.1) : 0;
  const paes = adultos * 2 + criancas;
  const farofaKg = teto(adultos * 0.05 + criancas * 0.03);
  const vinagreteKg = teto(adultos * 0.1 + criancas * 0.05);

  const bebidas = entrada.bebidas;
  const pessoasCerveja = bebidas
    ? bebidas.pessoasCerveja
    : Math.ceil((adultos * bebemCerveja) / 100);
  const latas = pessoasCerveja > 0 ? Math.ceil((pessoasCerveja * 1.5) / 0.35) : 0;
  const refrigeranteLitros = bebidas
    ? teto(bebidas.adultosRefri * 0.5 + bebidas.criancasRefri * 0.25)
    : teto(adultos * 0.5 + criancas * 0.25);
  const garrafasRefri = refrigeranteLitros > 0 ? Math.ceil(refrigeranteLitros / 2) : 0;
  const aguaLitros = bebidas
    ? teto(bebidas.adultosAgua * 0.5 + bebidas.criancasAgua * 0.25)
    : teto(adultos * 0.5 + criancas * 0.25);
  const garrafasAgua = aguaLitros > 0 ? Math.ceil(aguaLitros / 1.5) : 0;
  const bebemRefrigerante = bebidas ? bebidas.bebemRefrigerante : adultos + criancas;
  const bebemAgua = bebidas ? bebidas.bebemAgua : adultos + criancas;
  const outrasBebidas = bebidas ? bebidas.outras : [];

  const carvaoKg = comeCarne > 0 ? Math.max(3, Math.ceil(carneTotalKg)) : 0;
  const sacosCarvao = carvaoKg > 0 ? Math.ceil(carvaoKg / 4) : 0;
  const geloKg = teto(adultos + criancas * 0.5);
  const sacosGelo = geloKg > 0 ? Math.ceil(geloKg / 5) : 0;
  const salKg = comeCarne > 0 ? (pessoas > 12 ? 2 : 1) : 0;

  const itens = [
    montarItem("carneBovinaKg", "carnes", "Carne bovina", bovinaKg, kg(bovinaKg), precos),
    montarItem("linguicaKg", "carnes", "Linguiça", linguicaKg, kg(linguicaKg), precos),
    montarItem("frangoKg", "carnes", "Frango", frangoKg, kg(frangoKg), precos),
    montarItem("carneSuinaKg", "carnes", "Carne suína", suinaKg, kg(suinaKg), precos),
    montarItem("paoDeAlhoUn", "acompanhamentos", "Pão de alho", paes, plural(paes, "unidade", "unidades"), precos),
    montarItem("farofaKg", "acompanhamentos", "Farofa", farofaKg, kg(farofaKg), precos),
    montarItem("vinagreteKg", "acompanhamentos", "Vinagrete", vinagreteKg, kg(vinagreteKg), precos),
    montarItem("cervejaLata", "bebidas", "Cerveja lata 350 ml", latas, plural(latas, "lata", "latas"), precos),
    montarItem(
      "refrigerante2l",
      "bebidas",
      "Refrigerante 2 L",
      garrafasRefri,
      `${plural(garrafasRefri, "garrafa", "garrafas")} · ${refrigeranteLitros.toLocaleString("pt-BR")} L`,
      precos,
    ),
    montarItem(
      "agua15l",
      "bebidas",
      "Água 1,5 L",
      garrafasAgua,
      `${plural(garrafasAgua, "garrafa", "garrafas")} · ${aguaLitros.toLocaleString("pt-BR")} L`,
      precos,
    ),
    montarItem("carvao4kg", "apoio", "Carvão", sacosCarvao, `${plural(sacosCarvao, "saco", "sacos")} · ${carvaoKg} kg`, precos),
    montarItem("gelo5kg", "apoio", "Gelo", sacosGelo, `${plural(sacosGelo, "saco", "sacos")} · ${geloKg.toLocaleString("pt-BR")} kg`, precos),
    montarItem("salGrossoKg", "apoio", "Sal grosso", salKg, kg(salKg), precos),
  ].filter((item) => item.quantidade > 0);

  const totalBebidas = itens.filter((linha) => linha.grupo === "bebidas").reduce((soma, linha) => soma + linha.total, 0);
  const totalGeral = itens.reduce((soma, linha) => soma + linha.total, 0);

  return {
    pessoasLista,
    pessoas,
    adultos,
    criancas,
    semCarne,
    bebemCerveja,
    bebemCervejaQtd: pessoasCerveja,
    bebemRefrigerante,
    bebemAgua,
    outrasBebidas,
    precos,
    itens,
    totalBebidas: Math.round(totalBebidas * 100) / 100,
    totalGeral: Math.round(totalGeral * 100) / 100,
    totalPorPessoa: Math.round((totalGeral / pessoas) * 100) / 100,
    listaMontada,
    listaDesatualizada,
    itensMarcados,
    itensSemPreco,
  };
}

export function formatarDinheiro(valor: number): string {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function quantidadeNumerica(texto: string | null | undefined): number | null {
  if (!texto) return null;
  const encontrado = texto.trim().match(/(\d+(?:[.,]\d+)?)/);
  if (!encontrado) return null;
  const valor = Number(encontrado[1].replace(",", "."));
  return Number.isFinite(valor) && valor > 0 ? valor : null;
}

export function precoDoItem(valor: unknown): number | null {
  if (valor == null || valor === "") return null;
  if (typeof valor === "string") {
    const texto = valor.trim();
    if (texto === "") return null;
    const normalizado = texto.includes(",") ? texto.replace(/\./g, "").replace(",", ".") : texto;
    const numero = Number(normalizado);
    if (!Number.isFinite(numero) || numero < 0 || numero > 99999) return null;
    return Math.round(numero * 100) / 100;
  }
  const numero = typeof valor === "number" ? valor : Number(valor);
  if (!Number.isFinite(numero) || numero < 0 || numero > 99999) return null;
  return Math.round(numero * 100) / 100;
}

export function precoDoCorpo(corpo: unknown): number | null | false {
  if (typeof corpo !== "object" || corpo === null || !("preco" in corpo)) return null;
  const bruto = (corpo as { preco: unknown }).preco;
  if (bruto == null || bruto === "") return null;
  const preco = precoDoItem(bruto);
  return preco == null ? false : preco;
}

export function totalDoItem(preco: number | null, quantidade: string | null): number {
  if (preco == null) return 0;
  const quantidadeNumero = quantidadeNumerica(quantidade);
  return Math.round((quantidadeNumero == null ? preco : preco * quantidadeNumero) * 100) / 100;
}

export function totaisDaListaChurrasco(
  itens: { tags: string[]; preco: number | null; quantidade: string | null }[],
  pessoas: number,
  ehChurrasco: (tags: string[]) => boolean,
): { totalGeral: number; totalPorPessoa: number; itensMarcados: number; itensSemPreco: number } {
  const marcados = itens.filter((item) => ehChurrasco(item.tags));
  const totalGeral = Math.round(marcados.reduce((soma, item) => soma + totalDoItem(item.preco, item.quantidade), 0) * 100) / 100;
  return {
    totalGeral,
    totalPorPessoa: pessoas > 0 ? Math.round((totalGeral / pessoas) * 100) / 100 : 0,
    itensMarcados: marcados.length,
    itensSemPreco: marcados.filter((item) => item.preco == null).length,
  };
}
