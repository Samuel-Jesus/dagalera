import { contextoDoEventoLeitura, respostaDoEvento } from "@/lib/acesso";
import { marcarNotificacoesLidas } from "@/lib/notificacoes";
import { json } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST(_request: Request, contexto: { params: Promise<{ id: string }> }) {
  const { id } = await contexto.params;
  const acesso = await contextoDoEventoLeitura(id);
  if ("resposta" in acesso) return acesso.resposta;

  await marcarNotificacoesLidas(acesso.participante.id);
  const evento = await respostaDoEvento(id);
  return evento instanceof Response ? evento : json(evento);
}
