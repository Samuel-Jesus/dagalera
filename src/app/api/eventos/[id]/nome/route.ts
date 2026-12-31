import { contextoDoParticipante } from "@/lib/acesso";
import {
  aplicarBebidasDoPerfilSeFaltar,
  atualizarNomeParticipante,
  buscarParticipantePorId,
  montarEventoAberto,
} from "@/lib/eventos";
import { erro, json, lerJson, textoDoCampo } from "@/lib/http";
import { atualizarNomePessoa, cadastrarPessoaSeFaltar } from "@/lib/pessoas";
import { eventoAceitaMudanca, statusEventoDe, textoEventoFechado } from "@/lib/status-evento";
import { normalizarNome } from "@/lib/telefone";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, contexto: { params: Promise<{ id: string }> }) {
  const { id } = await contexto.params;
  const acesso = await contextoDoParticipante(id);
  if ("resposta" in acesso) return acesso.resposta;
  const status = statusEventoDe(acesso.evento.status);
  if (acesso.participante.nome_confirmado !== false && !eventoAceitaMudanca(status)) {
    return erro(textoEventoFechado(status), 409);
  }

  const nome = normalizarNome(textoDoCampo(await lerJson(request), "nome"));
  if (!nome) {
    return erro("Informe um nome com até 80 caracteres.", 400);
  }

  const primeiraConfirmacao = acesso.participante.nome_confirmado === false;
  await atualizarNomeParticipante(acesso.participante.id, nome);
  if (acesso.participante.telefone) {
    await cadastrarPessoaSeFaltar(acesso.participante.telefone, nome);
    await atualizarNomePessoa(acesso.participante.telefone, nome);
  }
  const atualizado = (await buscarParticipantePorId(id, acesso.participante.id)) ?? {
    ...acesso.participante,
    nome,
    nome_confirmado: true,
  };
  const participante = primeiraConfirmacao ? await aplicarBebidasDoPerfilSeFaltar(atualizado) : atualizado;
  return json(await montarEventoAberto(acesso.evento, participante));
}
