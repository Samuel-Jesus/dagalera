export type TrechoMarkdown =
  | { tipo: "texto"; texto: string }
  | { tipo: "negrito"; filhos: TrechoMarkdown[] }
  | { tipo: "italico"; filhos: TrechoMarkdown[] }
  | { tipo: "link"; href: string; filhos: TrechoMarkdown[] };

export type BlocoMarkdown =
  | { tipo: "titulo"; nivel: 3 | 4; filhos: TrechoMarkdown[] }
  | { tipo: "paragrafo"; linhas: TrechoMarkdown[][] }
  | { tipo: "lista"; ordenada: boolean; itens: TrechoMarkdown[][] };

const TAGS_BLOCO = new Set([
  "address",
  "article",
  "aside",
  "blockquote",
  "div",
  "dl",
  "fieldset",
  "figcaption",
  "figure",
  "footer",
  "form",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "header",
  "hgroup",
  "hr",
  "li",
  "main",
  "nav",
  "ol",
  "p",
  "pre",
  "section",
  "table",
  "ul",
]);

function escapar(texto: string): string {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function seguroHref(href: string): string | null {
  try {
    const url = new URL(href);
    if (url.protocol === "http:" || url.protocol === "https:") return url.toString();
    return null;
  } catch {
    return null;
  }
}

function escaparMarkdown(texto: string): string {
  return texto.replace(/\\/g, "\\\\").replace(/([*_[\]])/g, "\\$1");
}

function normalizarTexto(texto: string): string {
  return texto.replace(/\u00a0/g, " ");
}

function lerEscape(texto: string, indice: number): { texto: string; fim: number } | null {
  if (texto[indice] !== "\\" || indice + 1 >= texto.length) return null;
  return { texto: texto[indice + 1] ?? "", fim: indice + 2 };
}

function encontrarFecho(texto: string, inicio: number, marca: string): number {
  let i = inicio;
  while (i < texto.length) {
    const escape = lerEscape(texto, i);
    if (escape) {
      i = escape.fim;
      continue;
    }
    if (texto.startsWith(marca, i)) return i;
    i += 1;
  }
  return -1;
}

function encontrarFechoItalico(texto: string, inicio: number): number {
  let i = inicio;
  while (i < texto.length) {
    const escape = lerEscape(texto, i);
    if (escape) {
      i = escape.fim;
      continue;
    }
    if (texto.startsWith("**", i)) {
      const fim = encontrarFecho(texto, i + 2, "**");
      if (fim === -1) {
        i += 2;
        continue;
      }
      i = fim + 2;
      continue;
    }
    if (texto[i] === "*") return i;
    i += 1;
  }
  return -1;
}

function lerLink(
  texto: string,
  inicio: number,
): { href: string; rotulo: string; fim: number } | null {
  if (texto[inicio] !== "[") return null;
  let i = inicio + 1;
  let rotulo = "";
  while (i < texto.length && texto[i] !== "]") {
    const escape = lerEscape(texto, i);
    if (escape) {
      rotulo += escape.texto;
      i = escape.fim;
      continue;
    }
    if (texto[i] === "[") return null;
    rotulo += texto[i];
    i += 1;
  }
  if (texto[i] !== "]" || texto[i + 1] !== "(") return null;
  i += 2;
  let href = "";
  while (i < texto.length && texto[i] !== ")") {
    href += texto[i];
    i += 1;
  }
  if (texto[i] !== ")") return null;
  return { href, rotulo, fim: i + 1 };
}

export function analisarInline(texto: string): TrechoMarkdown[] {
  const partes: TrechoMarkdown[] = [];
  let i = 0;
  let buffer = "";

  const descarregar = () => {
    if (!buffer) return;
    partes.push({ tipo: "texto", texto: buffer });
    buffer = "";
  };

  while (i < texto.length) {
    const escape = lerEscape(texto, i);
    if (escape) {
      buffer += escape.texto;
      i = escape.fim;
      continue;
    }

    const link = lerLink(texto, i);
    if (link) {
      const href = seguroHref(link.href);
      descarregar();
      if (href) {
        partes.push({ tipo: "link", href, filhos: analisarInline(link.rotulo) });
      } else {
        partes.push(...analisarInline(link.rotulo));
      }
      i = link.fim;
      continue;
    }

    if (texto.startsWith("***", i)) {
      const fim = encontrarFecho(texto, i + 3, "***");
      if (fim > i + 3) {
        descarregar();
        partes.push({
          tipo: "negrito",
          filhos: [{ tipo: "italico", filhos: analisarInline(texto.slice(i + 3, fim)) }],
        });
        i = fim + 3;
        continue;
      }
    }

    if (texto.startsWith("**", i)) {
      const fim = encontrarFecho(texto, i + 2, "**");
      if (fim > i + 2) {
        descarregar();
        partes.push({ tipo: "negrito", filhos: analisarInline(texto.slice(i + 2, fim)) });
        i = fim + 2;
        continue;
      }
    }

    if (texto[i] === "*") {
      const fim = encontrarFechoItalico(texto, i + 1);
      if (fim > i + 1) {
        descarregar();
        partes.push({ tipo: "italico", filhos: analisarInline(texto.slice(i + 1, fim)) });
        i = fim + 1;
        continue;
      }
    }

    buffer += texto[i];
    i += 1;
  }

  descarregar();
  return partes;
}

function blocoDe(bloco: string): BlocoMarkdown {
  const linhas = bloco.split("\n");
  if (linhas.length === 1 && /^###\s+/.test(bloco)) {
    return { tipo: "titulo", nivel: 4, filhos: analisarInline(bloco.replace(/^###\s+/, "")) };
  }
  if (linhas.length === 1 && /^##\s+/.test(bloco)) {
    return { tipo: "titulo", nivel: 3, filhos: analisarInline(bloco.replace(/^##\s+/, "")) };
  }
  if (linhas.length === 1 && /^#\s+/.test(bloco)) {
    return { tipo: "titulo", nivel: 3, filhos: analisarInline(bloco.replace(/^#\s+/, "")) };
  }
  if (linhas.every((linha) => /^[-*]\s+/.test(linha))) {
    return {
      tipo: "lista",
      ordenada: false,
      itens: linhas.map((linha) => analisarInline(linha.replace(/^[-*]\s+/, ""))),
    };
  }
  if (linhas.every((linha) => /^\d+\.\s+/.test(linha))) {
    return {
      tipo: "lista",
      ordenada: true,
      itens: linhas.map((linha) => analisarInline(linha.replace(/^\d+\.\s+/, ""))),
    };
  }
  return { tipo: "paragrafo", linhas: linhas.map((linha) => analisarInline(linha)) };
}

export function analisarMarkdown(texto: string): BlocoMarkdown[] {
  return texto
    .replace(/\r\n/g, "\n")
    .trim()
    .split(/\n{2,}/)
    .filter(Boolean)
    .map(blocoDe);
}

function htmlDoInline(trechos: TrechoMarkdown[], novaAba: boolean): string {
  return trechos
    .map((trecho) => {
      if (trecho.tipo === "texto") return escapar(trecho.texto);
      if (trecho.tipo === "negrito") return `<strong>${htmlDoInline(trecho.filhos, novaAba)}</strong>`;
      if (trecho.tipo === "italico") return `<em>${htmlDoInline(trecho.filhos, novaAba)}</em>`;
      const extra = novaAba ? ' target="_blank" rel="noreferrer"' : "";
      return `<a href="${escapar(trecho.href)}"${extra}>${htmlDoInline(trecho.filhos, novaAba)}</a>`;
    })
    .join("");
}

export function markdownParaHtml(texto: string, novaAba = false): string {
  return analisarMarkdown(texto)
    .map((bloco) => {
      if (bloco.tipo === "titulo") {
        const tag = bloco.nivel === 4 ? "h4" : "h3";
        return `<${tag}>${htmlDoInline(bloco.filhos, novaAba)}</${tag}>`;
      }
      if (bloco.tipo === "lista") {
        const tag = bloco.ordenada ? "ol" : "ul";
        const itens = bloco.itens.map((item) => `<li>${htmlDoInline(item, novaAba)}</li>`).join("");
        return `<${tag}>${itens}</${tag}>`;
      }
      return `<p>${bloco.linhas.map((linha) => htmlDoInline(linha, novaAba)).join("<br>")}</p>`;
    })
    .join("");
}

function pesoNegrito(no: HTMLElement): boolean {
  const peso = no.style.fontWeight.trim().toLowerCase();
  if (!peso) return false;
  if (peso === "bold" || peso === "bolder") return true;
  const numero = Number(peso);
  return Number.isFinite(numero) && numero >= 600;
}

function estiloItalico(no: HTMLElement): boolean {
  const estilo = no.style.fontStyle.trim().toLowerCase();
  return estilo === "italic" || estilo === "oblique";
}

function temFilhoBloco(no: HTMLElement): boolean {
  return Array.from(no.children).some((filho) => TAGS_BLOCO.has(filho.tagName.toLowerCase()));
}

function inlineDoNo(no: Node): string {
  if (no.nodeType === Node.TEXT_NODE) return escaparMarkdown(normalizarTexto(no.textContent ?? ""));
  if (!(no instanceof HTMLElement)) return "";
  const tag = no.tagName.toLowerCase();
  if (tag === "br") return "\n";
  if (tag === "ul" || tag === "ol") return "";

  const filhos = Array.from(no.childNodes).map(inlineDoNo).join("");
  if (tag === "a") {
    const href = seguroHref(no.getAttribute("href") ?? "");
    const rotulo = filhos || (href ? escaparMarkdown(href) : "");
    return href ? `[${rotulo}](${href})` : filhos;
  }

  const negrito = tag === "strong" || tag === "b" || pesoNegrito(no);
  const italico = tag === "em" || tag === "i" || estiloItalico(no);
  if (!filhos) return "";
  if (negrito && italico) return `***${filhos}***`;
  if (negrito) return `**${filhos}**`;
  if (italico) return `*${filhos}*`;
  return filhos;
}

function markdownDaLista(no: HTMLElement, ordenada: boolean): string {
  const itens: string[] = [];

  const coletar = (lista: HTMLElement, numbered: boolean) => {
    for (const item of Array.from(lista.children)) {
      if (!(item instanceof HTMLElement) || item.tagName.toLowerCase() !== "li") continue;
      const nested = Array.from(item.children).filter(
        (filho): filho is HTMLElement =>
          filho instanceof HTMLElement && (filho.tagName.toLowerCase() === "ul" || filho.tagName.toLowerCase() === "ol"),
      );
      const texto = Array.from(item.childNodes)
        .filter((filho) => {
          if (!(filho instanceof HTMLElement)) return true;
          const tag = filho.tagName.toLowerCase();
          return tag !== "ul" && tag !== "ol";
        })
        .map(inlineDoNo)
        .join("")
        .replace(/\n+/g, " ")
        .trim();
      if (texto) itens.push(numbered ? `${itens.length + 1}. ${texto}` : `- ${texto}`);
      for (const filho of nested) coletar(filho, filho.tagName.toLowerCase() === "ol");
    }
  };

  coletar(no, ordenada);
  return itens.join("\n");
}

function blocosDe(raiz: HTMLElement): string[] {
  const saida: string[] = [];
  let corrido = "";

  const descarregar = () => {
    const texto = corrido.replace(/[ \t]+\n/g, "\n").trim();
    if (texto) saida.push(texto);
    corrido = "";
  };

  for (const no of Array.from(raiz.childNodes)) {
    if (no.nodeType === Node.TEXT_NODE) {
      corrido += escaparMarkdown(normalizarTexto(no.textContent ?? ""));
      continue;
    }
    if (!(no instanceof HTMLElement)) continue;
    const tag = no.tagName.toLowerCase();

    if (tag === "br") {
      corrido += "\n";
      continue;
    }
    if (tag === "ul" || tag === "ol") {
      descarregar();
      const lista = markdownDaLista(no, tag === "ol");
      if (lista) saida.push(lista);
      continue;
    }
    if (/^h[1-6]$/.test(tag)) {
      descarregar();
      const marca = tag === "h4" || tag === "h5" || tag === "h6" ? "###" : "##";
      const texto = inlineDoNo(no).replace(/\n+/g, " ").trim();
      if (texto) saida.push(`${marca} ${texto}`);
      continue;
    }
    if (TAGS_BLOCO.has(tag)) {
      descarregar();
      if (temFilhoBloco(no)) saida.push(...blocosDe(no));
      else {
        const texto = inlineDoNo(no).trim();
        if (texto) saida.push(texto);
      }
      continue;
    }
    corrido += inlineDoNo(no);
  }

  descarregar();
  return saida;
}

export function htmlParaMarkdown(html: string): string {
  const documento = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html");
  const raiz = documento.body.firstElementChild;
  if (!(raiz instanceof HTMLElement)) return "";
  return blocosDe(raiz).join("\n\n").trim();
}
