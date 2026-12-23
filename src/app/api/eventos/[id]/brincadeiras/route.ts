import { contextoDoEvento, respostaDoEvento } from "@/lib/acesso";
import { normalizarLink, origemDoLink } from "@/lib/brincadeiras";
import { buscarBrincadeiraPorUrl, criarBrincadeira } from "@/lib/eventos";
import { erro, json, lerJson, textoDoCampo } from "@/lib/http";
import { normalizarNome } from "@/lib/telefone";

export const dynamic = "force-dynamic";

export async function POST(request: Request, contexto: { params: Promise<{ id: string }> }) {
  const { id } = await contexto.params;
  const acesso = await contextoDoEvento(id);
  if ("resposta" in acesso) return acesso.resposta;

  const corpo = await lerJson(request);
  const nome = normalizarNome(textoDoCampo(corpo, "nome"));
  if (!nome) {
    return erro("Dê um nome à brincadeira, com até 80 caracteres.", 400);
  }

  const url = normalizarLink(textoDoCampo(corpo, "url"));
  if (!url) {
    return erro("Cole um link válido do YouTube, Instagram ou de outro lugar.", 400);
  }

  if (await buscarBrincadeiraPorUrl(id, url)) {
    return erro("Esse link já está na lista de brincadeiras.", 400);
  }

  await criarBrincadeira(id, nome, url, origemDoLink(url), acesso.participante.id);
  const evento = await respostaDoEvento(id);
  return evento instanceof Response ? evento : json(evento);
}
