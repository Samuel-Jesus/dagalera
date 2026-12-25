import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Walkthrough } from "@/componentes/walkthrough";
import { CHAVE_IDIOMA, idiomaDe } from "@/lib/idioma";
import { textosDe } from "@/lib/textos";

export async function generateMetadata(): Promise<Metadata> {
  const jar = await cookies();
  const textos = textosDe(idiomaDe(jar.get(CHAVE_IDIOMA)?.value));
  return {
    title: textos.tituloConhecer,
    description: textos.descricaoConhecer,
  };
}

export default async function PaginaConhecer({
  searchParams,
}: {
  searchParams: Promise<{ passo?: string; voltar?: string }>;
}) {
  const params = await searchParams;
  return <Walkthrough passoInicial={params.passo} voltar={params.voltar} />;
}
