import { contextoDoEventoLeitura } from "@/lib/acesso";
import { buscarFotoNotaCompra } from "@/lib/eventos";
import { bytesDaFoto } from "@/lib/foto-nota";
import { erro } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  contexto: { params: Promise<{ id: string; notaId: string }> },
) {
  const { id, notaId } = await contexto.params;
  const acesso = await contextoDoEventoLeitura(id);
  if ("resposta" in acesso) return acesso.resposta;

  const foto = await buscarFotoNotaCompra(id, notaId);
  const bytes = bytesDaFoto(foto?.foto);
  if (!foto || !bytes || !foto.foto_tipo) {
    return erro("Essa nota ainda não tem foto.", 404);
  }

  return new Response(bytes, {
    headers: {
      "content-type": foto.foto_tipo,
      "cache-control": "private, max-age=3600",
    },
  });
}
