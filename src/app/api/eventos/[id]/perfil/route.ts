import { contextoDoEvento } from "@/lib/acesso";
import { atualizarPresencaParticipante, montarEventoAberto } from "@/lib/eventos";
import { erro, json, lerJson } from "@/lib/http";
import { lerDadosPresenca } from "@/lib/presenca";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, contexto: { params: Promise<{ id: string }> }) {
  const { id } = await contexto.params;
  const acesso = await contextoDoEvento(id);
  if ("resposta" in acesso) return acesso.resposta;

  const presenca = lerDadosPresenca(await lerJson(request));
  if ("erro" in presenca) {
    return erro(presenca.erro, 400);
  }

  await atualizarPresencaParticipante(acesso.participante.id, presenca);
  return json(
    await montarEventoAberto(acesso.evento, {
      ...acesso.participante,
      perfil: presenca.perfil,
      come_carne: presenca.comeCarne,
      acompanhantes_adultos: presenca.acompanhantesAdultos,
      acompanhantes_criancas: presenca.acompanhantesCriancas,
      acompanhantes_sem_carne: presenca.acompanhantesSemCarne,
    }),
  );
}
