import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { PaginaPerfil } from "@/componentes/pagina-perfil";
import { CHAVE_IDIOMA, idiomaDe } from "@/lib/idioma";
import { buscarOuRecuperarPessoa } from "@/lib/pessoas";
import { telefoneDaSessao } from "@/lib/sessao";
import { textosDe } from "@/lib/textos";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const jar = await cookies();
  const textos = textosDe(idiomaDe(jar.get(CHAVE_IDIOMA)?.value));
  return { title: `${textos.perfil} · ${textos.marca}` };
}

export default async function PaginaDoPerfil() {
  const telefone = await telefoneDaSessao();
  const pessoa = telefone ? await buscarOuRecuperarPessoa(telefone) : null;
  if (!pessoa) redirect("/");
  return (
    <PaginaPerfil
      inicial={{
        autenticado: true,
        nome: pessoa.nome,
        bebidas: pessoa.bebidas,
      }}
    />
  );
}
