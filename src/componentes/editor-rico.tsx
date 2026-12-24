"use client";

import { useEffect, useRef, type KeyboardEvent, type MouseEvent } from "react";
import { TextoComIcone, type NomeIconeClay } from "@/componentes/icone-clay";
import { htmlParaMarkdown, markdownParaHtml } from "@/lib/markdown";

const ACOES: { rotulo: string; comando: string; valor?: string; icone: NomeIconeClay }[] = [
  { rotulo: "Título", comando: "formatBlock", valor: "h3", icone: "titulo" },
  { rotulo: "Negrito", comando: "bold", icone: "negrito" },
  { rotulo: "Itálico", comando: "italic", icone: "italico" },
  { rotulo: "Lista", comando: "insertUnorderedList", icone: "lista" },
  { rotulo: "Números", comando: "insertOrderedList", icone: "numeros" },
];

function headingDoNo(no: Node | null, limite: HTMLElement): HTMLElement | null {
  let atual: Node | null = no;
  while (atual && atual !== limite) {
    if (atual instanceof HTMLElement && /^H[1-6]$/.test(atual.tagName)) return atual;
    atual = atual.parentNode;
  }
  return null;
}

function colocarCursor(no: Node, noInicio: boolean) {
  const selecao = window.getSelection();
  if (!selecao) return;
  const faixa = document.createRange();
  faixa.selectNodeContents(no);
  faixa.collapse(noInicio);
  selecao.removeAllRanges();
  selecao.addRange(faixa);
}

export function EditorRico({
  id,
  rotulo,
  valor,
  onChange,
}: {
  id: string;
  rotulo: string;
  valor: string;
  onChange: (valor: string) => void;
}) {
  const area = useRef<HTMLDivElement>(null);
  const markdownAtual = useRef(valor);

  useEffect(() => {
    try {
      document.execCommand("defaultParagraphSeparator", false, "p");
    } catch {
      /* o navegador segue com o bloco padrão */
    }
  }, []);

  useEffect(() => {
    if (!area.current) return;
    if (markdownAtual.current === valor && area.current.innerHTML) return;
    markdownAtual.current = valor;
    area.current.innerHTML = markdownParaHtml(valor);
  }, [valor]);

  function publicar() {
    if (!area.current) return;
    const markdown = htmlParaMarkdown(area.current.innerHTML);
    markdownAtual.current = markdown;
    onChange(markdown);
  }

  function aplicar(comando: string, valorComando?: string) {
    area.current?.focus();
    if (comando === "formatBlock" && valorComando === "h3" && area.current) {
      const selecao = window.getSelection();
      const heading = headingDoNo(selecao?.anchorNode ?? null, area.current);
      document.execCommand("formatBlock", false, heading ? "p" : "h3");
      publicar();
      return;
    }
    document.execCommand(comando, false, valorComando);
    publicar();
  }

  function colocarLink() {
    const href = window.prompt("Cole o link, começando com https://");
    if (!href) return;
    aplicar("createLink", href.trim());
  }

  function sairDoTitulo(evento: KeyboardEvent<HTMLDivElement>) {
    if (evento.key !== "Enter" || evento.shiftKey || !area.current) return;
    const selecao = window.getSelection();
    if (!selecao || selecao.rangeCount === 0) return;
    const heading = headingDoNo(selecao.anchorNode, area.current);
    if (!heading) return;

    evento.preventDefault();
    const faixa = selecao.getRangeAt(0);
    const resto = document.createRange();
    resto.selectNodeContents(heading);
    resto.setStart(faixa.endContainer, faixa.endOffset);
    const conteudo = resto.extractContents();
    const paragrafo = document.createElement("p");
    if (conteudo.textContent?.trim()) paragrafo.appendChild(conteudo);
    else paragrafo.appendChild(document.createElement("br"));
    heading.after(paragrafo);
    if (!heading.textContent?.trim()) heading.appendChild(document.createElement("br"));
    colocarCursor(paragrafo, true);
    publicar();
  }

  function impedirLink(evento: MouseEvent<HTMLDivElement>) {
    const alvo = evento.target as HTMLElement | null;
    if (alvo?.closest("a")) evento.preventDefault();
  }

  return (
    <div className="editor-rico">
      <p className="editor-rotulo" id={`${id}-rotulo`}>
        {rotulo}
      </p>
      <div className="editor-barra" role="toolbar" aria-label="Formatação do texto">
        {ACOES.map((acao) => (
          <button
            key={acao.rotulo}
            className="botao-mini"
            type="button"
            onMouseDown={(evento) => evento.preventDefault()}
            onClick={() => aplicar(acao.comando, acao.valor)}
          >
            <TextoComIcone icone={acao.icone}>{acao.rotulo}</TextoComIcone>
          </button>
        ))}
        <button
          className="botao-mini"
          type="button"
          onMouseDown={(evento) => evento.preventDefault()}
          onClick={colocarLink}
        >
          <TextoComIcone icone="link">Link</TextoComIcone>
        </button>
      </div>
      <div
        ref={area}
        id={id}
        className="editor-area"
        contentEditable
        role="textbox"
        aria-multiline="true"
        aria-labelledby={`${id}-rotulo`}
        data-placeholder="Escreva as regras e como será o evento."
        onInput={publicar}
        onKeyDown={sairDoTitulo}
        onClick={impedirLink}
        suppressContentEditableWarning
      />
    </div>
  );
}
