import Link from "next/link";
import { TextoComIcone } from "@/componentes/icone-clay";

export function EventoAusente() {
  return (
    <section className="cartao">
      <h1>Evento não encontrado</h1>
      <p className="ajuda">Confira o link ou peça um novo para quem organiza.</p>
      <Link className="botao" href="/">
        <TextoComIcone icone="inicio">Ir para o início</TextoComIcone>
      </Link>
    </section>
  );
}
