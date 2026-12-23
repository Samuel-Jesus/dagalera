import { cookies } from "next/headers";
import { COOKIE_SESSAO } from "@/lib/sessao";

export const dynamic = "force-dynamic";

export async function POST() {
  (await cookies()).set(COOKIE_SESSAO, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return Response.json({ ok: true }, { headers: { "cache-control": "private, no-store" } });
}
