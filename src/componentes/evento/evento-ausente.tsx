import Link from "next/link";

export function EventoAusente() {
  return (
    <section className="cartao">
      <h1>Evento não encontrado</h1>
      <p className="ajuda">Confira o link ou peça um novo para quem organiza.</p>
      <Link className="botao" href="/">
        Ir para o início
      </Link>
    </section>
  );
}
