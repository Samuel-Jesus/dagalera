import { contextoDoEvento } from "@/lib/acesso";
import { bebidasParaGravar, lerDadosBebidas } from "@/lib/bebidas";
import { atualizarBebidasParticipante, buscarParticipantePorId, montarEventoAberto } from "@/lib/eventos";
import { erro, json, lerJson } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, contexto: { params: Promise<{ id: string }> }) {
  const { id } = await contexto.params;
  const acesso = await contextoDoEvento(id);
  if ("resposta" in acesso) return acesso.resposta;

  const bebidas = lerDadosBebidas(await lerJson(request));
  if ("erro" in bebidas) return erro(bebidas.erro, 400);

  const gravar = bebidasParaGravar(bebidas, acesso.participante.perfil === "crianca");
  await atualizarBebidasParticipante(acesso.participante.id, gravar);
  const atual = (await buscarParticipantePorId(id, acesso.participante.id)) ?? acesso.participante;
  return json(await montarEventoAberto(acesso.evento, atual));
}
