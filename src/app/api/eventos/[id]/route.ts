import { contextoDoOrganizador, contextoDoOrganizadorGestao } from "@/lib/acesso";
import {
  apagarEvento,
  atualizarAreasEvento,
  atualizarAvisoEvento,
  atualizarNomeEvento,
  atualizarQuandoEvento,
  buscarEvento,
  buscarParticipante,
  eventoPublico,
  montarEventoAberto,
} from "@/lib/eventos";
import { areasDoCorpo, temAlgumaArea } from "@/lib/areas-evento";
import { erro, json, lerJson, textoDoCampo } from "@/lib/http";
import { notificarConfirmados } from "@/lib/notificacoes";
import { lerDadosQuando } from "@/lib/quando";
import { buscarOuRecuperarPessoa } from "@/lib/pessoas";
import { telefoneDaSessao } from "@/lib/sessao";
import { normalizarNome } from "@/lib/telefone";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, contexto: { params: Promise<{ id: string }> }) {
  const { id } = await contexto.params;
  const evento = await buscarEvento(id);
  if (!evento) {
    return erro("Evento não encontrado.", 404);
  }

  const telefone = await telefoneDaSessao();
  const participante = telefone ? await buscarParticipante(id, telefone) : null;
  if (!participante) {
    const pessoa = telefone ? await buscarOuRecuperarPessoa(telefone) : null;
    return json({
      autenticado: false,
      evento: eventoPublico(evento),
      nome: pessoa?.nome ?? null,
    });
  }

  return json(await montarEventoAberto(evento, participante));
}

export async function PATCH(request: Request, contexto: { params: Promise<{ id: string }> }) {
  const { id } = await contexto.params;
  const acesso = await contextoDoOrganizador(id);
  if ("resposta" in acesso) return acesso.resposta;

  const corpo = await lerJson(request);
  const bruto = typeof corpo === "object" && corpo !== null ? (corpo as Record<string, unknown>) : {};
  const atualizaQuando = "data" in bruto || "hora" in bruto || "local" in bruto;
  const atualizaAviso = "aviso" in bruto;
  const atualizaAreas = "areas" in bruto;
  const nomeBruto = textoDoCampo(corpo, "nome");

  if (nomeBruto !== "") {
    const nome = normalizarNome(nomeBruto);
    if (!nome) return erro("Dê um nome ao evento, com até 80 caracteres.", 400);
    await atualizarNomeEvento(id, nome);
  } else if (!atualizaQuando && !atualizaAviso && !atualizaAreas) {
    return erro("Dê um nome ao evento, com até 80 caracteres.", 400);
  }

  if (atualizaAreas) {
    const areas = areasDoCorpo(corpo);
    if (!areas || !temAlgumaArea(areas)) {
      return erro("Escolha pelo menos uma parte do evento.", 400);
    }
    await atualizarAreasEvento(id, areas);
  }

  if (atualizaQuando) {
    const quando = lerDadosQuando(corpo);
    if (!quando.ok) return erro(quando.erro, 400);
    const mudouQuando =
      (acesso.evento.quando_data ?? null) !== quando.dados.data ||
      (acesso.evento.quando_hora ? acesso.evento.quando_hora.slice(0, 5) : null) !== quando.dados.hora ||
      (acesso.evento.local_evento ?? null) !== quando.dados.local;
    await atualizarQuandoEvento(id, quando.dados);
    if (mudouQuando) {
      await notificarConfirmados(
        id,
        "A data, o horário ou o local do evento mudou.",
        "inicio",
        acesso.participante.id,
      );
    }
  }

  if (atualizaAviso) {
    if (typeof bruto.aviso !== "string") {
      return erro("Escreva as regras do evento em texto.", 400);
    }
    const aviso = bruto.aviso.replace(/\r\n/g, "\n").trim();
    if (aviso.length > 4000) {
      return erro("As regras precisam ter até 4000 caracteres.", 400);
    }
    const avisoAnterior = acesso.evento.aviso?.trim() ?? "";
    await atualizarAvisoEvento(id, aviso === "" ? null : aviso);
    if (aviso !== avisoAnterior) {
      await notificarConfirmados(id, "As regras do evento foram atualizadas.", "inicio", acesso.participante.id);
    }
  }

  const evento = await buscarEvento(id);
  if (!evento) return erro("Evento não encontrado.", 404);
  return json(await montarEventoAberto(evento, acesso.participante));
}

export async function DELETE(_request: Request, contexto: { params: Promise<{ id: string }> }) {
  const { id } = await contexto.params;
  const acesso = await contextoDoOrganizadorGestao(id);
  if ("resposta" in acesso) return acesso.resposta;

  await apagarEvento(id);
  return json({ ok: true });
}
