import { IconeClay } from "@/componentes/icone-clay";
import type { OrigemBrincadeira } from "@/lib/brincadeiras";
import { textoDaOrigem } from "@/lib/brincadeiras";

export function IconeOrigem({ origem }: { origem: OrigemBrincadeira }) {
  const icone = origem === "youtube" ? "youtube" : origem === "instagram" ? "instagram" : "link";
  return (
    <span className={`origem origem-${origem}`}>
      <IconeClay nome={icone} tamanho="sm" />
      {textoDaOrigem(origem)}
    </span>
  );
}
