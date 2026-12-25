export function ResumoLista({
  total,
  totalUm,
  totalVarios,
  pendentes,
  pendenteTexto,
  feitas,
  feitaUm,
  feitaVarios,
}: {
  total: number;
  totalUm: string;
  totalVarios: string;
  pendentes: number;
  pendenteTexto: string;
  feitas?: number;
  feitaUm?: string;
  feitaVarios?: string;
}) {
  return (
    <p className="lista-resumo">
      <span className="lista-resumo-item">
        <strong>{total}</strong> {total === 1 ? totalUm : totalVarios}
      </span>
      <span
        className={`lista-resumo-item ${
          pendentes === 0 ? "lista-resumo-ok" : "lista-resumo-falta"
        }`}
      >
        <strong>{pendentes}</strong> {pendenteTexto}
      </span>
      {feitas && feitas > 0 && feitaUm && feitaVarios ? (
        <span className="lista-resumo-item lista-resumo-ok">
          <strong>{feitas}</strong> {feitas === 1 ? feitaUm : feitaVarios}
        </span>
      ) : null}
    </p>
  );
}
