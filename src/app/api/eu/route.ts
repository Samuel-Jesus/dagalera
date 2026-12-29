import { json } from "@/lib/http";
import { lerSessaoHome } from "@/lib/leitura-pagina";

export const dynamic = "force-dynamic";

export async function GET() {
  return json(await lerSessaoHome());
}
