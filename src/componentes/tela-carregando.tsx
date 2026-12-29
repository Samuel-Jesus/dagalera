import { cookies } from "next/headers";
import { IconeClay } from "@/componentes/icone-clay";
import { CHAVE_IDIOMA, idiomaDe } from "@/lib/idioma";
import { textosDe } from "@/lib/textos";

export async function TelaCarregando({ larga = false }: { larga?: boolean }) {
  const jar = await cookies();
  const textos = textosDe(idiomaDe(jar.get(CHAVE_IDIOMA)?.value));

  return (
    <main className={larga ? "pagina pagina-larga" : "pagina"}>
      <p className="marca marca-discreta">
        <IconeClay nome="festa" tamanho="sm" />
        {textos.marca}
      </p>
      <p className="carregando" role="status">
        {textos.carregando}
      </p>
    </main>
  );
}
