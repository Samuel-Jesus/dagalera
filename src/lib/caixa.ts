import { totalDoItem } from "@/lib/churrasco";

export type ItemDoCaixa = {
  compraFeita: boolean;
  preco: number | null;
  quantidade: string | null;
};

export type PessoaDoCaixa = {
  pago: boolean;
  valorPago?: number | null;
  isento: boolean;
};

export function valorRecebidoDaPessoa(pessoa: PessoaDoCaixa, custo: number | null): number {
  if (pessoa.isento) return 0;
  if (pessoa.valorPago != null && pessoa.valorPago > 0) return arredondar(pessoa.valorPago);
  if (pessoa.pago && custo != null) return custo;
  return 0;
}

export type ContasDoCaixa = {
  pessoas: number;
  pagos: number;
  total: number;
  arrecadado: number;
  falta: number;
  gastou: number;
  noCaixa: number;
  comprasFeitas: number;
  comprasFeitasSemPreco: number;
};

function arredondar(valor: number): number {
  return Math.round(valor * 100) / 100;
}

export function gastoDasCompras(itens: ItemDoCaixa[]): {
  gastou: number;
  comprasFeitas: number;
  comprasFeitasSemPreco: number;
} {
  const feitas = itens.filter((item) => item.compraFeita);
  const comPreco = feitas.filter((item) => item.preco != null);
  const gastou = arredondar(
    comPreco.reduce((soma, item) => soma + totalDoItem(item.preco, item.quantidade), 0),
  );
  return {
    gastou,
    comprasFeitas: feitas.length,
    comprasFeitasSemPreco: feitas.length - comPreco.length,
  };
}

export function contasDoCaixa(
  custo: number | null,
  pessoas: PessoaDoCaixa[],
  itens: ItemDoCaixa[],
): ContasDoCaixa {
  const pagantes = pessoas.filter((pessoa) => !pessoa.isento);
  const recebidos = pagantes.map((pessoa) => valorRecebidoDaPessoa(pessoa, custo));
  const pagos = recebidos.filter((valor) => valor > 0).length;
  const total = custo == null ? 0 : arredondar(custo * pagantes.length);
  const arrecadado = arredondar(recebidos.reduce((soma, valor) => soma + valor, 0));
  const gasto = gastoDasCompras(itens);
  return {
    pessoas: pagantes.length,
    pagos,
    total,
    arrecadado,
    falta: arredondar(Math.max(0, total - arrecadado)),
    gastou: gasto.gastou,
    noCaixa: arredondar(arrecadado - gasto.gastou),
    comprasFeitas: gasto.comprasFeitas,
    comprasFeitasSemPreco: gasto.comprasFeitasSemPreco,
  };
}
