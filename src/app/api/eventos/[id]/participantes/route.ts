import { contextoDoOrganizador, respostaDoEvento } from "@/lib/acesso";
import { adicionarParticipantePendente, buscarParticipante } from "@/lib/eventos";
import { erro, json, lerJson, textoDoCampo } from "@/lib/http";
import { notificarOrganizadores, notificarPessoa } from "@/lib/notificacoes";
import { normalizarNome, normalizarTelefoneBrasileiro } from "@/lib/telefone";

export const dynamic = "force-dynamic";

export async function POST(request: Request, contexto: { params: Promise<{ id: string }> }) {
  const { id } = await contexto.params;
  const acesso = await contextoDoOrganizador(id);
  if ("resposta" in acesso) return acesso.resposta;

  const corpo = await lerJson(request);
  const telefoneBruto = textoDoCampo(corpo, "telefone").trim();
  const nome = normalizarNome(textoDoCampo(corpo, "nome"));
  const bruto = typeof corpo === "object" && corpo !== null ? (corpo as { isento?: unknown; organizador?: unknown }) : {};
  const isento = bruto.isento === true;
  const organizador = bruto.organizador === true;

  if (!nome) {
    return erro("Informe um nome com até 80 caracteres.", 400);
  }
  if (organizador && telefoneBruto === "") {
    return erro("Para organizar o evento, a pessoa precisa de telefone.", 400);
  }

  let telefone: string | null = null;
  if (telefoneBruto) {
    telefone = normalizarTelefoneBrasileiro(telefoneBruto);
    if (!telefone) {
      return erro("Telefone inválido. Use DDD e o número.", 400);
    }
    if (telefone === acesso.participante.telefone) {
      return erro("Você já está na lista.", 400);
    }
    const existente = await buscarParticipante(id, telefone);
    if (existente) {
      return erro("Essa pessoa já está na lista.", 409);
    }
  }

  const pessoa = await adicionarParticipantePendente(id, telefone, nome, isento, organizador);
  await notificarPessoa(id, pessoa.id, "Você entrou na lista do evento.", "inicio", acesso.participante.id);
  if (pessoa.organizador) {
    await notificarPessoa(id, pessoa.id, "Você agora organiza o evento.", "inicio", acesso.participante.id);
  }
  await notificarOrganizadores(id, `${pessoa.nome} entrou na lista.`, "pessoas", [
    acesso.participante.id,
    pessoa.id,
  ]);
  const evento = await respostaDoEvento(id);
  return evento instanceof Response ? evento : json(evento);
}
