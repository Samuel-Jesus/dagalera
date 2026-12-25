export type Idioma = "pt" | "en";

export const CHAVE_IDIOMA = "dagalera-idioma";

export function idiomaDe(valor: unknown): Idioma {
  return valor === "en" ? "en" : "pt";
}

export function idiomaDoCookie(cookie: string | null | undefined): Idioma {
  if (!cookie) return "pt";
  const parte = cookie
    .split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith(`${CHAVE_IDIOMA}=`));
  return idiomaDe(parte?.slice(CHAVE_IDIOMA.length + 1));
}

export function idiomaDoPedido(request: Request): Idioma {
  return idiomaDoCookie(request.headers.get("cookie"));
}

export function lerIdiomaSalvo(): Idioma {
  try {
    const local = window.localStorage.getItem(CHAVE_IDIOMA);
    if (local === "en" || local === "pt") return local;
  } catch {
    /* A escolha continua no cookie, se houver. */
  }
  const cookie = document.cookie
    .split(";")
    .map((parte) => parte.trim())
    .find((parte) => parte.startsWith(`${CHAVE_IDIOMA}=`));
  return idiomaDe(cookie?.slice(CHAVE_IDIOMA.length + 1));
}

export function salvarIdioma(idioma: Idioma) {
  try {
    window.localStorage.setItem(CHAVE_IDIOMA, idioma);
  } catch {
    /* O cookie ainda guarda a escolha neste aparelho. */
  }
  document.cookie = `${CHAVE_IDIOMA}=${idioma}; path=/; max-age=31536000; samesite=lax`;
  document.documentElement.lang = idioma === "en" ? "en" : "pt-BR";
}
