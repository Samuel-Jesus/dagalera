import { contextoDoOrganizador, respostaDoEvento } from "@/lib/acesso";
import { mesclarPrecos } from "@/lib/churrasco";
import { contarPessoasDoChurrasco, salvarChurrasco } from "@/lib/eventos";
import { erro, json, lerJson } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, contexto: { params: Promise<{ id: string }> }) {
  const { id } = await contexto.params;
  const acesso = await contextoDoOrganizador(id);
  if ("resposta" in acesso) return acesso.resposta;

  const corpo = await lerJson(request);
  if (typeof corpo !== "object" || corpo === null) {
    return erro("Envie as pessoas e os preços do churrasco.", 400);
  }

  const dados = corpo as { pessoas?: unknown; bebemCerveja?: unknown; precos?: unknown };
  const pessoasBrutas =
    typeof dados.pessoas === "string" && dados.pessoas.trim() !== ""
      ? Number(dados.pessoas)
      : dados.pessoas;
  const pessoas =
    pessoasBrutas === null || pessoasBrutas === ""
      ? null
      : typeof pessoasBrutas === "number"
        ? Math.floor(pessoasBrutas)
        : Number.NaN;
  if (pessoas !== null && (!Number.isFinite(pessoas) || pessoas < 0 || pessoas > 300)) {
    return erro("Informe de 0 a 300 pessoas.", 400);
  }

  const cervejaBruta =
    typeof dados.bebemCerveja === "string" ? Number(dados.bebemCerveja) : dados.bebemCerveja;
  const bebemCerveja = typeof cervejaBruta === "number" ? Math.floor(cervejaBruta) : Number.NaN;
  if (!Number.isFinite(bebemCerveja) || bebemCerveja < 0 || bebemCerveja > 100) {
    return erro("Informe de 0 a 100 para quem bebe cerveja.", 400);
  }

  const pessoasLista = await contarPessoasDoChurrasco(id);
  const pessoasSalvas = pessoas !== null && pessoas === pessoasLista ? null : pessoas;
  await salvarChurrasco(id, pessoasSalvas, bebemCerveja, mesclarPrecos(dados.precos));
  const evento = await respostaDoEvento(id);
  return evento instanceof Response ? evento : json(evento);
}
