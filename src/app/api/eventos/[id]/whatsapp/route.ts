import { contextoDoOrganizadorGestao, respostaDoEvento } from "@/lib/acesso";
import { atualizarWhatsappEvento, buscarEvento, tomWhatsappDoEvento, whatsappAtivoDe } from "@/lib/eventos";
import { evolutionConfigurada } from "@/lib/evolution";
import { erro, json, lerJson } from "@/lib/http";
import { contarDestinatariosWhatsapp, dispararWhatsapp, listarHistoricoWhatsapp, previasWhatsapp } from "@/lib/whatsapp";
import { idiomaDe, idiomaDoPedido } from "@/lib/idioma";
import { tipoWhatsappValido, tomWhatsappValido } from "@/lib/whatsapp-tipos";

export const dynamic = "force-dynamic";

export async function GET(request: Request, contexto: { params: Promise<{ id: string }> }) {
  const { id } = await contexto.params;
  const acesso = await contextoDoOrganizadorGestao(id);
  if ("resposta" in acesso) return acesso.resposta;

  const evento = await buscarEvento(id);
  if (!evento) return erro("Evento não encontrado.", 404);

  const url = new URL(request.url);
  const idiomaPedido = url.searchParams.get("idioma");
  const idioma = idiomaPedido === "en" || idiomaPedido === "pt" ? idiomaDe(idiomaPedido) : idiomaDoPedido(request);

  return json({
    ativo: whatsappAtivoDe(evento),
    tom: tomWhatsappDoEvento(evento),
    configurado: evolutionConfigurada(),
    destinatarios: await contarDestinatariosWhatsapp(id),
    previas: await previasWhatsapp(id, `${url.origin}/e/${id}`, idioma),
    historico: await listarHistoricoWhatsapp(id),
  });
}

export async function PATCH(request: Request, contexto: { params: Promise<{ id: string }> }) {
  const { id } = await contexto.params;
  const acesso = await contextoDoOrganizadorGestao(id);
  if ("resposta" in acesso) return acesso.resposta;

  const evento = await buscarEvento(id);
  if (!evento) return erro("Evento não encontrado.", 404);

  const corpo = await lerJson(request);
  const bruto = typeof corpo === "object" && corpo !== null ? (corpo as Record<string, unknown>) : {};
  const ativo = "ativo" in bruto ? bruto.ativo : whatsappAtivoDe(evento);
  const tom = "tom" in bruto ? bruto.tom : tomWhatsappDoEvento(evento);
  if (typeof ativo !== "boolean") {
    return erro("Diga se o WhatsApp deste evento fica ligado.", 400);
  }
  if (!tomWhatsappValido(tom)) {
    return erro("Escolha o tom: Rústico, Brincadeira ou Cordial.", 400);
  }

  await atualizarWhatsappEvento(id, ativo, tom);
  const aberto = await respostaDoEvento(id);
  return aberto instanceof Response ? aberto : json(aberto);
}

export async function POST(request: Request, contexto: { params: Promise<{ id: string }> }) {
  const { id } = await contexto.params;
  const acesso = await contextoDoOrganizadorGestao(id);
  if ("resposta" in acesso) return acesso.resposta;

  const corpo = await lerJson(request);
  const bruto = typeof corpo === "object" && corpo !== null ? (corpo as { tipo?: unknown; idioma?: unknown }) : {};
  const tipo = bruto.tipo;
  if (!tipoWhatsappValido(tipo)) {
    return erro("Escolha o tipo de mensagem.", 400);
  }
  const idioma = bruto.idioma === "en" || bruto.idioma === "pt" ? idiomaDe(bruto.idioma) : idiomaDoPedido(request);

  const origem = new URL(request.url).origin;
  const resultado = await dispararWhatsapp(id, tipo, `${origem}/e/${id}`, idioma);
  if (!resultado.ok) {
    return erro(resultado.erro, resultado.status);
  }

  const aberto = await respostaDoEvento(id);
  if (aberto instanceof Response) return aberto;
  return json({
    ...aberto,
    whatsappEnvio: { enviadas: resultado.enviadas, falhas: resultado.falhas },
  });
}
