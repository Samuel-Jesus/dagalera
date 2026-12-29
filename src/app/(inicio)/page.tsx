import { PaginaInicial } from "@/componentes/pagina-inicial";
import { lerSessaoHome, type SessaoHome } from "@/lib/leitura-pagina";

export const dynamic = "force-dynamic";

export default async function PaginaDaHome() {
  let sessaoInicial: SessaoHome | null = null;
  try {
    sessaoInicial = await lerSessaoHome();
  } catch {
    sessaoInicial = null;
  }

  return <PaginaInicial sessaoInicial={sessaoInicial} />;
}
