import { contextoDoOrganizador, respostaDoEvento } from "@/lib/acesso";
import { atualizarChavePix, atualizarCustoPorPessoa } from "@/lib/eventos";
import { erro, json, lerJson } from "@/lib/http";
import { normalizarChavePix } from "@/lib/pix";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, contexto: { params: Promise<{ id: string }> }) {
  const { id } = await contexto.params;
  const acesso = await contextoDoOrganizador(id);
  if ("resposta" in acesso) return acesso.resposta;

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
      await atualizarCustoPorPessoa(id, Math.round(valor * 100) / 100);
    }
  }

  if (temPix) {
    const pixBruto = bruto.chavePix;
    if (pixBruto === null || pixBruto === "") {
      await atualizarChavePix(id, null);
    } else if (typeof pixBruto !== "string") {
      return erro("Informe a chave Pix.", 400);
    } else {
      const chave = normalizarChavePix(pixBruto);
      if (!chave) {
        return erro("Informe a chave Pix, com até 140 caracteres.", 400);
      }
      await atualizarChavePix(id, chave);
    }
  }

  const evento = await respostaDoEvento(id);
  return evento instanceof Response ? evento : json(evento);
}
