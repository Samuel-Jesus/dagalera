import { cookies } from "next/headers";
import { normalizarTelefoneBrasileiro } from "@/lib/telefone";

export const COOKIE_SESSAO = "reveillon_telefone";

export async function telefoneDaSessao(): Promise<string | null> {
  const bruto = (await cookies()).get(COOKIE_SESSAO)?.value ?? "";
  return normalizarTelefoneBrasileiro(bruto);
}

export async function abrirSessao(telefone: string): Promise<void> {
  (await cookies()).set(COOKIE_SESSAO, telefone, opcoesCookie());
}

export function opcoesCookie() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 60 * 24 * 400,
    secure: process.env.NODE_ENV === "production",
  };
}
