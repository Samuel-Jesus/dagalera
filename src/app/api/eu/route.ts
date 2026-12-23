import { listarEventosDaPessoa } from "@/lib/eventos";
import { json } from "@/lib/http";
import { buscarOuRecuperarPessoa } from "@/lib/pessoas";
import { telefoneDaSessao } from "@/lib/sessao";

export const dynamic = "force-dynamic";

export async function GET() {
  const telefone = await telefoneDaSessao();
  if (!telefone) {
    return json({ autenticado: false, nome: null, eventos: [] });
  }

  const pessoa = await buscarOuRecuperarPessoa(telefone);
  if (!pessoa) {
    return json({ autenticado: false, nome: null, eventos: [] });
  }

  return json({
    autenticado: true,
    nome: pessoa.nome,
    eventos: await listarEventosDaPessoa(telefone),
  });
}
