import { contextoDoOrganizador, respostaDoEvento } from "@/lib/acesso";
import {
  atualizarChavePix,
  atualizarCustoPorPessoa,
  buscarEvento,
  chavePixDe,
  custoPorPessoaDe,
} from "@/lib/eventos";
import { formatarDinheiro } from "@/lib/churrasco";
import { erro, json, lerJson } from "@/lib/http";
import { notificarConfirmados } from "@/lib/notificacoes";
import { normalizarChavePix } from "@/lib/pix";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, contexto: { params: Promise<{ id: string }> }) {
  const { id } = await contexto.params;
  const acesso = await contextoDoOrganizador(id);
  if ("resposta" in acesso) return acesso.resposta;

  const eventoAtual = await buscarEvento(id);
  if (!eventoAtual) return erro("Evento não encontrado.", 404);
  const custoAnterior = custoPorPessoaDe(eventoAtual);
  const pixAnterior = chavePixDe(eventoAtual);

  const corpo = await lerJson(request);
  const bruto = typeof corpo === "object" && corpo !== null ? (corpo as Record<string, unknown>) : {};
  const temCusto = "custoPorPessoa" in bruto;
  const temPix = "chavePix" in bruto;
  if (!temCusto && !temPix) {
    return erro("Informe o valor por pessoa ou a chave Pix.", 400);
  }

  if (temCusto) {
    const custoBruto = bruto.custoPorPessoa;
    if (custoBruto === null || custoBruto === "") {
      await atualizarCustoPorPessoa(id, null);
      if (custoAnterior != null) {
        await notificarConfirmados(id, "O valor por pessoa foi tirado.", "pessoas", acesso.participante.id);
      }
    } else {
      const valor =
        typeof custoBruto === "number"
          ? custoBruto
          : typeof custoBruto === "string"
            ? Number(custoBruto.replace(",", "."))
            : Number.NaN;
      if (!Number.isFinite(valor) || valor <= 0 || valor > 100000) {
        return erro("Informe o valor por pessoa, maior que zero.", 400);
      }
      const custo = Math.round(valor * 100) / 100;
      await atualizarCustoPorPessoa(id, custo);
      if (custoAnterior !== custo) {
        await notificarConfirmados(
          id,
          `O valor por pessoa agora é ${formatarDinheiro(custo)}.`,
          "pessoas",
          acesso.participante.id,
        );
      }
    }
  }

  if (temPix) {
    const pixBruto = bruto.chavePix;
    if (pixBruto === null || pixBruto === "") {
      await atualizarChavePix(id, null);
      if (pixAnterior) {
        await notificarConfirmados(id, "A chave Pix do evento foi tirada.", "pessoas", acesso.participante.id);
      }
    } else if (typeof pixBruto !== "string") {
      return erro("Informe a chave Pix.", 400);
    } else {
      const chave = normalizarChavePix(pixBruto);
      if (!chave) {
        return erro("Informe a chave Pix, com até 140 caracteres.", 400);
      }
      await atualizarChavePix(id, chave);
      if (pixAnterior !== chave) {
        await notificarConfirmados(id, "A chave Pix do evento foi atualizada.", "pessoas", acesso.participante.id);
      }
    }
  }

  const evento = await respostaDoEvento(id);
  return evento instanceof Response ? evento : json(evento);
}
