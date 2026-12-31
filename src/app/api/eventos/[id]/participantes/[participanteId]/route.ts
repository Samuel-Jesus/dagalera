import { contextoDoOrganizador, respostaDoEvento } from "@/lib/acesso";
import { bebidasParaGravar, lerDadosBebidas } from "@/lib/bebidas";
import {
  atualizarBebidasParticipante,
  atualizarIsentoParticipante,
  atualizarOrganizadorParticipante,
  atualizarPagamentoParticipante,
  buscarEvento,
  buscarParticipantePorId,
  contarOrganizadores,
  custoPorPessoaDe,
  participanteEhOrganizador,
  removerParticipante,
  valorPagoDe,
} from "@/lib/eventos";
import { erro, json, lerJson } from "@/lib/http";
import { notificarOrganizadores, notificarPessoa } from "@/lib/notificacoes";

export const dynamic = "force-dynamic";

export async function DELETE(
  _request: Request,
  contexto: { params: Promise<{ id: string; participanteId: string }> },
) {
  const { id, participanteId } = await contexto.params;
  const acesso = await contextoDoOrganizador(id);
  if ("resposta" in acesso) return acesso.resposta;

  if (participanteId === acesso.participante.id) {
    return erro("Para sair você mesmo, use Não vou mais.", 400);
  }

  const participante = await buscarParticipantePorId(id, participanteId);
  if (!participante) {
    return erro("Essa pessoa não está na lista.", 404);
  }

  if (participanteEhOrganizador(participante) && (await contarOrganizadores(id)) <= 1) {
    return erro("O evento precisa de pelo menos uma pessoa para organizar.", 400);
  }

  await removerParticipante(participante.id);
  await notificarOrganizadores(id, `${participante.nome} saiu da lista.`, "pessoas", acesso.participante.id);
  const evento = await respostaDoEvento(id);
  return evento instanceof Response ? evento : json(evento);
}

export async function PATCH(
  request: Request,
  contexto: { params: Promise<{ id: string; participanteId: string }> },
) {
  const { id, participanteId } = await contexto.params;
  const acesso = await contextoDoOrganizador(id);
  if ("resposta" in acesso) return acesso.resposta;

  const eventoAtual = await buscarEvento(id);
  if (!eventoAtual) return erro("Evento não encontrado.", 404);

  const participante = await buscarParticipantePorId(id, participanteId);
  if (!participante) {
    return erro("Essa pessoa não está na lista.", 404);
  }

  const corpo = await lerJson(request);
  const bruto =
    typeof corpo === "object" && corpo !== null
      ? (corpo as {
          pago?: unknown;
          valorPago?: unknown;
          isento?: unknown;
          organizador?: unknown;
          bebidas?: unknown;
        })
      : {};
  const temPago = "pago" in bruto;
  const temValorPago = "valorPago" in bruto;
  const temIsento = "isento" in bruto;
  const temOrganizador = "organizador" in bruto;
  const temBebidas = "bebidas" in bruto;

  if (!temPago && !temValorPago && !temIsento && !temOrganizador && !temBebidas) {
    return erro("Diga se a pessoa já pagou, se está isenta ou se organiza o evento.", 400);
  }
  if (temPago && typeof bruto.pago !== "boolean") {
    return erro("Diga se a pessoa já pagou.", 400);
  }
  if (temIsento && typeof bruto.isento !== "boolean") {
    return erro("Diga se a pessoa está isenta.", 400);
  }
  if (temOrganizador && typeof bruto.organizador !== "boolean") {
    return erro("Diga se a pessoa organiza o evento.", 400);
  }
  if (temPago && temIsento && bruto.pago === true && bruto.isento === true) {
    return erro("Quem está isento não entra como pago.", 400);
  }

  if (temBebidas) {
    if (participante.telefone) {
      return erro("Só quem organiza marca as bebidas da pessoa sem telefone.", 400);
    }
    const bebidas = lerDadosBebidas(bruto.bebidas);
    if ("erro" in bebidas) return erro(bebidas.erro, 400);
    await atualizarBebidasParticipante(
      participante.id,
      bebidasParaGravar(bebidas, participante.perfil === "crianca"),
    );
  }

  if (temOrganizador) {
    const organiza = bruto.organizador === true;
    if (organiza && !participante.telefone) {
      return erro("Para organizar o evento, a pessoa precisa de telefone.", 400);
    }
    if (!organiza && participanteEhOrganizador(participante) && (await contarOrganizadores(id)) <= 1) {
      return erro("O evento precisa de pelo menos uma pessoa para organizar.", 400);
    }
    await atualizarOrganizadorParticipante(participante.id, organiza);
    if (organiza !== participanteEhOrganizador(participante)) {
      await notificarPessoa(
        id,
        participante.id,
        organiza ? "Você agora organiza o evento." : "Você não organiza mais o evento.",
        "inicio",
        acesso.participante.id,
      );
    }
  }

  if (temIsento) {
    const isento = bruto.isento === true;
    await atualizarIsentoParticipante(participante.id, isento);
    if (isento !== Boolean(participante.isento)) {
      await notificarPessoa(
        id,
        participante.id,
        isento ? "Você ficou isento do valor." : "O isento foi tirado.",
        "eu",
        acesso.participante.id,
      );
    }
  }

  if (temPago || temValorPago) {
    const custo = custoPorPessoaDe(eventoAtual);
    if (custo == null) {
      return erro("Defina o valor por pessoa antes de marcar quem pagou.", 400);
    }
    if (participante.isento && !(temIsento && bruto.isento === false)) {
      return erro("Tire o isento antes de marcar o pagamento.", 400);
    }

    const desfazer = temPago && bruto.pago === false;
    let valorPago: number | null = null;
    if (!desfazer) {
      if (temValorPago) {
        const brutoValor =
          typeof bruto.valorPago === "number"
            ? bruto.valorPago
            : typeof bruto.valorPago === "string"
              ? Number(bruto.valorPago.replace(",", "."))
              : Number.NaN;
        if (!Number.isFinite(brutoValor) || brutoValor <= 0 || brutoValor > 100000) {
          return erro("Informe o valor que a pessoa pagou.", 400);
        }
        valorPago = Math.round(brutoValor * 100) / 100;
      } else {
        valorPago = custo;
      }
    }

    const pago = !desfazer;
    await atualizarPagamentoParticipante(participante.id, pago, valorPago);
    const valorAnterior = valorPagoDe(participante.valor_pago);
    const estavaPago = Boolean(participante.pago);
    if (pago !== estavaPago) {
      await notificarPessoa(
        id,
        participante.id,
        pago ? "Seu pagamento foi marcado." : "Seu pagamento foi desmarcado.",
        "eu",
        acesso.participante.id,
      );
    } else if (pago && valorPago !== valorAnterior) {
      await notificarPessoa(
        id,
        participante.id,
        "O valor do seu pagamento foi atualizado.",
        "eu",
        acesso.participante.id,
      );
    }
  }

  const evento = await respostaDoEvento(id);
  return evento instanceof Response ? evento : json(evento);
}
