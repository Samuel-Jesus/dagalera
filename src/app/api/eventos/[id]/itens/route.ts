import { contextoDoOrganizador, respostaDoEvento } from "@/lib/acesso";
import { precoDoCorpo } from "@/lib/churrasco";
import { criarItem } from "@/lib/eventos";
import { erro, json, lerJson, textoDoCampo } from "@/lib/http";
import { notificarConfirmados } from "@/lib/notificacoes";
import { tagsDoCorpo } from "@/lib/tags-item";
import { normalizarNome, normalizarTextoOpcional } from "@/lib/telefone";

export const dynamic = "force-dynamic";

export async function POST(request: Request, contexto: { params: Promise<{ id: string }> }) {
  const { id } = await contexto.params;
  const acesso = await contextoDoOrganizador(id);
  if ("resposta" in acesso) return acesso.resposta;

  const corpo = await lerJson(request);
  const nome = normalizarNome(textoDoCampo(corpo, "nome"));
  if (!nome) {
    return erro("Dê um nome ao item, com até 80 caracteres.", 400);
  }

  const quantidadeBruta = textoDoCampo(corpo, "quantidade");
  const observacaoBruta = textoDoCampo(corpo, "observacao");
  const quantidade = quantidadeBruta.trim() === "" ? null : normalizarTextoOpcional(quantidadeBruta, 40);
  const observacao = observacaoBruta.trim() === "" ? null : normalizarTextoOpcional(observacaoBruta, 140);
  if (quantidadeBruta.trim() !== "" && !quantidade) {
    return erro("A quantidade pode ter até 40 caracteres.", 400);
  }
  if (observacaoBruta.trim() !== "" && !observacao) {
    return erro("A observação pode ter até 140 caracteres.", 400);
  }

  const tags = tagsDoCorpo(corpo);
  if (!tags) {
    return erro("Use até 6 tags, cada uma com até 24 caracteres.", 400);
  }

  const preco = precoDoCorpo(corpo);
  if (preco === false) {
    return erro("Informe um preço válido, ou deixe o campo vazio.", 400);
  }

  await criarItem(id, nome, quantidade, observacao, tags, preco);
  await notificarConfirmados(id, `Novo item para comprar: ${nome}.`, "compras", acesso.participante.id);
  const evento = await respostaDoEvento(id);
  return evento instanceof Response ? evento : json(evento);
}
