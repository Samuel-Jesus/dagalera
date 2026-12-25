import { formatarDinheiro, type PlanoChurrasco } from "@/lib/churrasco";
import type { Idioma } from "@/lib/idioma";
import { textoQuandoLocal, type DadosQuando } from "@/lib/quando";
import {
  nomeCalculoExibido,
  textoOrigem,
  textoQuantidadeCalculo,
  textoStatus,
  textoTag,
  textosDe,
} from "@/lib/textos";
import type { StatusEvento } from "@/lib/status-evento";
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
  idioma?: Idioma;
}): string {
  const idioma = entrada.idioma ?? "pt";
  const t = textosDe(idioma);
  const linhas = [entrada.nome];
  if (entrada.status) linhas.push(textoStatus(entrada.status, idioma));
  const quando = textoQuandoLocal(entrada.quando, idioma);
  if (quando) linhas.push(quando);

  const pessoas =
    entrada.pessoas === 1 ? `1 ${t.pessoa}` : `${entrada.pessoas} ${t.pessoasPlural}`;
  linhas.push("", pessoas);

  if (entrada.participantes.length > 0) {
    linhas.push(t.quemVaiResumo);
    for (const pessoa of entrada.participantes) {
      linhas.push(`- ${pessoa.nome}`);
    }
  }

  const compras = entrada.itens.map((item) => {
    const quantidade = item.quantidade ? ` · ${textoQuantidadeCalculo(item.quantidade, idioma)}` : "";
    const preco = item.preco != null ? ` · ${formatarDinheiro(item.preco)}` : "";
    const tags = item.tags?.length ? ` · ${item.tags.map((tag) => textoTag(tag, idioma)).join(", ")}` : "";
    return `- ${nomeCalculoExibido(item.nome, idioma)}${quantidade}${preco}${tags}`;
  });

  if (compras.length > 0) {
    linhas.push("", t.oQueComprar);
    linhas.push(...compras);
  }

  if (entrada.churrasco.itensMarcados > 0) {
    linhas.push(
      "",
      t.totalItensChurrasco(formatarDinheiro(entrada.churrasco.totalGeral)),
      t.porPessoaValor(formatarDinheiro(entrada.churrasco.totalPorPessoa)),
    );
  }

  if (entrada.brincadeiras.length > 0) {
    linhas.push("", `${t.brincadeiras}:`);
    for (const brincadeira of entrada.brincadeiras) {
      const votos =
        brincadeira.votos === 0
          ? t.semVotoAinda
          : brincadeira.votos === 1
            ? `1 ${t.voto}`
            : `${brincadeira.votos} ${t.votos}`;
      linhas.push(`- ${brincadeira.nome} · ${textoOrigem(brincadeira.origem, idioma)} · ${votos}`);
      linhas.push(`  ${brincadeira.url}`);
    }
  }

  if (entrada.link) {
    linhas.push("", entrada.link);
  }

  return linhas.join("\n");
}
