import { erro } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function PATCH() {
  return erro("Abra o link do evento para atualizar o nome.", 410);
}
