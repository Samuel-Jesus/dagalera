import { contextoDoOrganizador, respostaDoEvento } from "@/lib/acesso";
import { assinaturaDoPlano } from "@/lib/churrasco";
import { completarItensDoCalculo, montarEventoAberto, salvarAssinaturaLista } from "@/lib/eventos";
import { erro, json } from "@/lib/http";
import { idiomaDoPedido } from "@/lib/idioma";
import { notificarConfirmados } from "@/lib/notificacoes";

export const dynamic = "force-dynamic";

export async function POST(request: Request, contexto: { params: Promise<{ id: string }> }) {
  const { id } = await contexto.params;
  const acesso = await contextoDoOrganizador(id);
  if ("resposta" in acesso) return acesso.resposta;

  const eventoAtual = await montarEventoAberto(acesso.evento, acesso.participante);
  if (eventoAtual.itens.length > 0) {
    return erro("A lista de compras já tem itens. Marque a tag Churrasco e o preço nos itens que quiser somar.", 409);
  }

  await completarItensDoCalculo(id, eventoAtual.churrasco.itens, idiomaDoPedido(request));
  await salvarAssinaturaLista(id, assinaturaDoPlano(eventoAtual.churrasco));
  await notificarConfirmados(
    id,
    "As carnes e bebidas sugeridas entraram na lista de compras.",
    "compras",
    acesso.participante.id,
  );
  const evento = await respostaDoEvento(id);
  return evento instanceof Response ? evento : json(evento);
}
