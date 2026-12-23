import type { ReactNode } from "react";
import { analisarMarkdown, type TrechoMarkdown } from "@/lib/markdown";

function inline(trechos: TrechoMarkdown[], chave: string): ReactNode[] {
  return trechos.map((trecho, indice) => {
    const id = `${chave}-${indice}`;
    if (trecho.tipo === "texto") return trecho.texto;
    if (trecho.tipo === "negrito") return <strong key={id}>{inline(trecho.filhos, id)}</strong>;
    if (trecho.tipo === "italico") return <em key={id}>{inline(trecho.filhos, id)}</em>;
    return (
      <a key={id} href={trecho.href} target="_blank" rel="noreferrer">
        {inline(trecho.filhos, id)}
      </a>
    );
  });
}

export function TextoMarkdown({ texto }: { texto: string }) {
  const blocos = analisarMarkdown(texto);
  return (
    <div className="texto-md">
      {blocos.map((bloco, indice) => {
        const chave = `md-${indice}`;
        if (bloco.tipo === "titulo") {
          const Tag = bloco.nivel === 4 ? "h4" : "h3";
          return <Tag key={chave}>{inline(bloco.filhos, chave)}</Tag>;
        }
        if (bloco.tipo === "lista") {
          const Tag = bloco.ordenada ? "ol" : "ul";
          return (
            <Tag key={chave}>
              {bloco.itens.map((item, itemIndice) => (
                <li key={`${chave}-${itemIndice}`}>{inline(item, `${chave}-${itemIndice}`)}</li>
              ))}
            </Tag>
          );
        }
        return (
          <p key={chave}>
            {bloco.linhas.map((linha, linhaIndice) => (
              <span key={`${chave}-${linhaIndice}`}>
                {linhaIndice > 0 ? <br /> : null}
                {inline(linha, `${chave}-${linhaIndice}`)}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}
