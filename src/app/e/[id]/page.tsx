import type { Metadata } from "next";
import { cookies } from "next/headers";
import { PaginaEvento } from "@/componentes/pagina-evento";
import { buscarEvento } from "@/lib/eventos";
import { CHAVE_IDIOMA, idiomaDe } from "@/lib/idioma";
import { lerEventoPagina, type EventoPagina } from "@/lib/leitura-pagina";
import { textosDe } from "@/lib/textos";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const jar = await cookies();
  const textos = textosDe(idiomaDe(jar.get(CHAVE_IDIOMA)?.value));
  const evento = await buscarEvento(id);
  return {
    title: evento?.nome ?? textos.marca,
  };
}

export default async function PaginaDoEvento({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let inicial: EventoPagina | undefined;
  try {
    inicial = await lerEventoPagina(id);
  } catch {
    inicial = undefined;
  }

  return <PaginaEvento eventoId={id} inicial={inicial} />;
}
