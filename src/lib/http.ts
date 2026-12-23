const SEM_CACHE = { "cache-control": "private, no-store" };

export function json(dados: unknown, status = 200): Response {
  return Response.json(dados, { status, headers: SEM_CACHE });
}

export function erro(mensagem: string, status: number): Response {
  return json({ erro: mensagem }, status);
}

export async function lerJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export function textoDoCampo(corpo: unknown, campo: string): string {
  if (typeof corpo !== "object" || corpo === null) return "";
  const valor = (corpo as Record<string, unknown>)[campo];
  return typeof valor === "string" ? valor : "";
}
