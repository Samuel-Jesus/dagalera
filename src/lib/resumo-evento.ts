import { textoDaOrigem } from "@/lib/brincadeiras";
import { formatarDinheiro, type PlanoChurrasco } from "@/lib/churrasco";
import { textoQuandoLocal, type DadosQuando } from "@/lib/quando";
import { textoStatusEvento, type StatusEvento } from "@/lib/status-evento";
import type { BrincadeiraPublica, ItemPublico, PresencaPublica } from "@/lib/tipos";

export function montarResumoGrupo(entrada: {
  nome: string;
  status?: StatusEvento;
  quando: DadosQuando;
  pessoas: number;
  participantes: PresencaPublica[];
  itens: ItemPublico[];
  brincadeiras: BrincadeiraPublica[];
  churrasco: PlanoChurrasco;
  link: string;
}): string {
  const linhas = [entrada.nome];
  if (entrada.status) linhas.push(textoStatusEvento(entrada.status));
  const quando = textoQuandoLocal(entrada.quando);
  if (quando) linhas.push(quando);

  const pessoas = entrada.pessoas === 1 ? "1 pessoa" : `${entrada.pessoas} pessoas`;
  linhas.push("", pessoas);

  if (entrada.participantes.length > 0) {
    linhas.push("Quem vai:");
    for (const pessoa of entrada.participantes) {
      linhas.push(`- ${pessoa.nome}`);
    }
  }

  const compras =
    entrada.itens.length > 0
      ? entrada.itens.map((item) => {
          const quantidade = item.quantidade ? ` · ${item.quantidade}` : "";
          const tags = item.tags?.length ? ` · ${item.tags.join(", ")}` : "";
          return `- ${item.nome}${quantidade}${tags}`;
        })
      : entrada.churrasco.itens.map((item) => `- ${item.nome} · ${item.quantidadeTexto}`);

  if (compras.length > 0) {
    linhas.push("", "O que comprar:");
    linhas.push(...compras);
  }

  if (entrada.churrasco.pessoas > 0) {
    linhas.push(
      "",
      `Total aproximado: ${formatarDinheiro(entrada.churrasco.totalGeral)}`,
      `${formatarDinheiro(entrada.churrasco.totalPorPessoa)} por pessoa`,
    );
  }

  if (entrada.churrasco.listaDesatualizada) {
    linhas.push("", "A lista de compras pode estar desatualizada.");
  }

  if (entrada.brincadeiras.length > 0) {
    linhas.push("", "Brincadeiras:");
    for (const brincadeira of entrada.brincadeiras) {
      const votos =
        brincadeira.votos === 0
          ? "sem voto ainda"
          : brincadeira.votos === 1
            ? "1 voto"
            : `${brincadeira.votos} votos`;
      linhas.push(`- ${brincadeira.nome} · ${textoDaOrigem(brincadeira.origem)} · ${votos}`);
      linhas.push(`  ${brincadeira.url}`);
    }
  }

  if (entrada.link) {
    linhas.push("", entrada.link);
  }

  return linhas.join("\n");
}
