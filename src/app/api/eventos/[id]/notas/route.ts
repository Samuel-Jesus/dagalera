import { contextoDoEvento, respostaDoEvento } from "@/lib/acesso";
import { contarNotasCompra, criarNotaCompra } from "@/lib/eventos";
import { notificarOrganizadores } from "@/lib/notificacoes";
import { fotoNotaValida, MAX_NOTAS_EVENTO } from "@/lib/foto-nota";
import { erro, json } from "@/lib/http";
import { normalizarTextoOpcional } from "@/lib/telefone";

export const dynamic = "force-dynamic";

export async function POST(request: Request, contexto: { params: Promise<{ id: string }> }) {
  const { id } = await contexto.params;
  const acesso = await contextoDoEvento(id);
  if ("resposta" in acesso) return acesso.resposta;

  let formulario: FormData;
  try {
    formulario = await request.formData();
  } catch {
    return erro("Envie a foto da nota para guardar.", 400);
  }

  const arquivo = formulario.get("foto");
  if (!(arquivo instanceof File)) {
    return erro("Escolha a foto da nota do que foi comprado.", 400);
  }

  const tipo = arquivo.type || "image/jpeg";
  const bytes = Buffer.from(await arquivo.arrayBuffer());
  const foto = fotoNotaValida(bytes, tipo);
  if (!foto) {
    return erro("Use uma foto JPEG, PNG ou WebP, com até 600 KB depois de compactar.", 400);
  }

  const nomeBruto = formulario.get("nome");
  const nomeTexto = typeof nomeBruto === "string" ? nomeBruto : "";
  const nome = nomeTexto.trim() === "" ? null : normalizarTextoOpcional(nomeTexto, 80);
  if (nomeTexto.trim() !== "" && !nome) {
    return erro("O nome da nota pode ter até 80 caracteres.", 400);
  }

  if ((await contarNotasCompra(id)) >= MAX_NOTAS_EVENTO) {
    return erro("Este evento já tem 40 notas. Tire uma antiga para guardar outra.", 400);
  }

  await criarNotaCompra(id, nome, foto.bytes, foto.tipo, acesso.participante.id);
  await notificarOrganizadores(
    id,
    nome ? `${acesso.participante.nome} guardou a nota de ${nome}.` : `${acesso.participante.nome} guardou a nota das compras.`,
    "compras",
    acesso.participante.id,
  );
  const evento = await respostaDoEvento(id);
  return evento instanceof Response ? evento : json(evento);
}
