import { contextoDoOrganizador, respostaDoEvento } from "@/lib/acesso";
import { assinaturaDoPlano } from "@/lib/churrasco";
import {
  atualizarItem,
  buscarItemPorNome,
  criarItem,
  montarEventoAberto,
  salvarAssinaturaLista,
} from "@/lib/eventos";
import { json } from "@/lib/http";
import { notificarConfirmados } from "@/lib/notificacoes";
import { mesclarTag, TAG_CHURRASCO } from "@/lib/tags-item";

export const dynamic = "force-dynamic";

export async function POST(_request: Request, contexto: { params: Promise<{ id: string }> }) {
  const { id } = await contexto.params;
  const acesso = await contextoDoOrganizador(id);
  if ("resposta" in acesso) return acesso.resposta;

  const eventoAtual = await montarEventoAberto(acesso.evento, acesso.participante);

  for (const item of eventoAtual.churrasco.itens) {
    const existente = await buscarItemPorNome(id, item.nome);
    if (existente) {
      await atualizarItem(
        existente.id,
        item.nome,
        item.quantidadeTexto,
        existente.observacao,
        mesclarTag(existente.tags, TAG_CHURRASCO),
      );
      continue;
    }
    await criarItem(id, item.nome, item.quantidadeTexto, null, [TAG_CHURRASCO]);
  }

  await salvarAssinaturaLista(id, assinaturaDoPlano(eventoAtual.churrasco));
  await notificarConfirmados(
    id,
    "A lista de compras do churrasco foi atualizada.",
    "compras",
    acesso.participante.id,
  );
  const evento = await respostaDoEvento(id);
  return evento instanceof Response ? evento : json(evento);
}
