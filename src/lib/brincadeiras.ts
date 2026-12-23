export type OrigemBrincadeira = "youtube" | "instagram" | "outro";

const LIMITE_LINK = 500;

export function normalizarLink(valor: string): string | null {
  let texto = valor.trim();
  if (!texto || texto.length > LIMITE_LINK) return null;
  if (!/^https?:\/\//i.test(texto)) {
    texto = `https://${texto}`;
  }
  try {
    const url = new URL(texto);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!url.hostname.includes(".")) return null;
    return url.toString();
  } catch {
    return null;
  }
}

function hostDoLink(link: string): string {
  try {
    return new URL(link).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
}

export function origemDoLink(link: string): OrigemBrincadeira {
  const host = hostDoLink(link);
  if (
    host === "youtu.be" ||
    host === "youtube.com" ||
    host.endsWith(".youtube.com") ||
    host === "youtube-nocookie.com" ||
    host.endsWith(".youtube-nocookie.com")
  ) {
    return "youtube";
  }
  if (host === "instagram.com" || host.endsWith(".instagram.com") || host === "instagr.am") {
    return "instagram";
  }
  return "outro";
}

export function textoDaOrigem(origem: OrigemBrincadeira): string {
  if (origem === "youtube") return "YouTube";
  if (origem === "instagram") return "Instagram";
  return "Outro link";
}

export function origemValida(valor: string): OrigemBrincadeira {
  if (valor === "youtube" || valor === "instagram") return valor;
  return "outro";
}
