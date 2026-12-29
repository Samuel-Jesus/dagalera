import { buscarOuRecuperarPessoa } from "@/lib/pessoas";
import {
  apagarInscricaoPush,
  atualizarIdiomaPush,
  chavePublicaPush,
  lerInscricaoDoCorpo,
  salvarInscricaoPush,
} from "@/lib/push";
import { erro, json, lerJson, textoDoCampo } from "@/lib/http";
import { idiomaDe } from "@/lib/idioma";
import { telefoneDaSessao } from "@/lib/sessao";

export const dynamic = "force-dynamic";

async function telefoneComConta() {
  const telefone = await telefoneDaSessao();
  if (!telefone) return { resposta: erro("Entre com seu telefone para continuar.", 401) };
  const pessoa = await buscarOuRecuperarPessoa(telefone);
  if (!pessoa) return { resposta: erro("Entre com seu telefone para continuar.", 401) };
  return { telefone };
}

export async function GET() {
  try {
    return json({ chavePublica: await chavePublicaPush() });
  } catch {
    return json({ chavePublica: null });
  }
}

export async function PUT(request: Request) {
  const acesso = await telefoneComConta();
  if ("resposta" in acesso) return acesso.resposta;

  const inscricao = lerInscricaoDoCorpo(await lerJson(request));
  if (!inscricao) return erro("Não foi possível ligar as notificações neste aparelho.", 400);

  await salvarInscricaoPush(acesso.telefone, inscricao);
  return json({ ok: true });
}

export async function PATCH(request: Request) {
  const acesso = await telefoneComConta();
  if ("resposta" in acesso) return acesso.resposta;

  const corpo = await lerJson(request);
  const endpoint = textoDoCampo(corpo, "endpoint").trim();
  if (!endpoint.startsWith("https://")) {
    return erro("Não foi possível atualizar as notificações neste aparelho.", 400);
  }
  const idioma = idiomaDe(
    typeof corpo === "object" && corpo !== null ? (corpo as { idioma?: unknown }).idioma : undefined,
  );
  await atualizarIdiomaPush(acesso.telefone, endpoint, idioma);
  return json({ ok: true });
}

export async function DELETE(request: Request) {
  const acesso = await telefoneComConta();
  if ("resposta" in acesso) return acesso.resposta;

  const endpoint = textoDoCampo(await lerJson(request), "endpoint").trim();
  if (!endpoint) return erro("Não foi possível desligar as notificações neste aparelho.", 400);
  await apagarInscricaoPush(acesso.telefone, endpoint);
  return json({ ok: true });
}
