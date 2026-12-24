import { textoStatusEvento, type StatusEvento } from "@/lib/status-evento";

export function SeloStatusEvento({ status }: { status: StatusEvento }) {
  return <span className={`selo-status selo-status-${status}`}>{textoStatusEvento(status)}</span>;
}
