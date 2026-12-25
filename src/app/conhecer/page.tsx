import type { Metadata } from "next";
import { Walkthrough } from "@/componentes/walkthrough";

export const metadata: Metadata = {
  title: "Como funciona · DaGalera Eventos",
  description: "Veja o que o DaGalera Eventos faz e como usar presença, compras, tarefas, pagamento e brincadeiras.",
};

export default async function PaginaConhecer({
  searchParams,
}: {
  searchParams: Promise<{ passo?: string; voltar?: string }>;
}) {
  const params = await searchParams;
  return <Walkthrough passoInicial={params.passo} voltar={params.voltar} />;
}
