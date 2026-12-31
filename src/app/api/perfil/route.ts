import { lerDadosBebidas } from "@/lib/bebidas";
import { erro, json, lerJson } from "@/lib/http";
import { atualizarBebidasPessoa, buscarOuRecuperarPessoa } from "@/lib/pessoas";
import { telefoneDaSessao } from "@/lib/sessao";

export const dynamic = "force-dynamic";

async function contaDaSessao() {
  const telefone = await telefoneDaSessao();
  if (!telefone) return { resposta: erro("Entre com seu telefone para continuar.", 401) };
  const pessoa = await buscarOuRecuperarPessoa(telefone);
  if (!pessoa) return { resposta: erro("Entre com seu telefone para continuar.", 401) };
  return { pessoa };
}

export async function GET() {
  const acesso = await contaDaSessao();
  if ("resposta" in acesso) return acesso.resposta;
  return json({
    autenticado: true,
    nome: acesso.pessoa.nome,
    bebidas: acesso.pessoa.bebidas,
  });
}

export async function PATCH(request: Request) {
  const acesso = await contaDaSessao();
  if ("resposta" in acesso) return acesso.resposta;

  const bebidas = lerDadosBebidas(await lerJson(request));
  if ("erro" in bebidas) return erro(bebidas.erro, 400);

  await atualizarBebidasPessoa(acesso.pessoa.telefone, bebidas);
  return json({
    autenticado: true,
    nome: acesso.pessoa.nome,
    bebidas,
  });
}
