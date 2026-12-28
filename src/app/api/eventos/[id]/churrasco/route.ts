import { contextoDoOrganizador, respostaDoEvento } from "@/lib/acesso";
import { mesclarPrecos } from "@/lib/churrasco";
import { salvarChurrasco } from "@/lib/eventos";
import { erro, json, lerJson } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, contexto: { params: Promise<{ id: string }> }) {
  const { id } = await contexto.params;
  const acesso = await contextoDoOrganizador(id);
  if ("resposta" in acesso) return acesso.resposta;

  const corpo = await lerJson(request);
  if (typeof corpo !== "object" || corpo === null) {
    return erro("Envie a cerveja e os preços do churrasco.", 400);
  }

  const dados = corpo as { bebemCerveja?: unknown; precos?: unknown };
  const cervejaBruta =
    typeof dados.bebemCerveja === "string" ? Number(dados.bebemCerveja) : dados.bebemCerveja;
  const bebemCerveja = typeof cervejaBruta === "number" ? Math.floor(cervejaBruta) : Number.NaN;
  if (!Number.isFinite(bebemCerveja) || bebemCerveja < 0 || bebemCerveja > 100) {
    return erro("Informe de 0 a 100 para quem bebe cerveja.", 400);
  }

  await salvarChurrasco(id, bebemCerveja, mesclarPrecos(dados.precos));
  const evento = await respostaDoEvento(id);
  return evento instanceof Response ? evento : json(evento);
}
