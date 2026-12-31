import { contextoDoEvento } from "@/lib/acesso";
import { atualizarBebidasParticipante, atualizarPresencaParticipante, buscarParticipante, montarEventoAberto } from "@/lib/eventos";
import { bebidasDeLinha, bebidasParaGravar } from "@/lib/bebidas";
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
  if (presenca.perfil === "crianca" && acesso.participante.bebidas_marcadas && acesso.participante.bebe_cerveja) {
    await atualizarBebidasParticipante(
      acesso.participante.id,
      bebidasParaGravar(bebidasDeLinha(acesso.participante), true),
    );
  }
  const atual =
    (acesso.participante.telefone
      ? await buscarParticipante(id, acesso.participante.telefone)
      : null) ?? {
      ...acesso.participante,
      perfil: presenca.perfil,
      come_carne: presenca.comeCarne,
      acompanhantes_adultos: presenca.acompanhantesAdultos,
      acompanhantes_criancas: presenca.acompanhantesCriancas,
      acompanhantes_sem_carne: presenca.acompanhantesSemCarne,
    };
  return json(await montarEventoAberto(acesso.evento, atual));
}
