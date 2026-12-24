"use client";

import { FormEvent, useMemo, useState } from "react";
import { TituloComIcone } from "@/componentes/icone-clay";
import { AvatarClay } from "@/componentes/avatar-clay";
import { IconeOrigem } from "@/componentes/icone-origem";
import type { BrincadeiraPublica, PessoaPublica } from "@/lib/tipos";

export function BlocoBrincadeiras({
  brincadeiras,
  eu,
  organizador,
  somenteLeitura = false,
  enviando,
  onAdicionar,
  onVotar,
  onRemover,
}: {
  brincadeiras: BrincadeiraPublica[];
  eu: PessoaPublica;
  organizador: boolean;
  somenteLeitura?: boolean;
  enviando: boolean;
  onAdicionar: (nome: string, url: string) => Promise<boolean>;
  onVotar: (brincadeiraId: string, ativo: boolean) => Promise<void>;
  onRemover: (brincadeiraId: string) => Promise<void>;
}) {
  const [nome, setNome] = useState("");
  const [url, setUrl] = useState("");
  const [removendoId, setRemovendoId] = useState<string | null>(null);
  const maisVotos = useMemo(
    () => brincadeiras.reduce((maior, item) => Math.max(maior, item.votos), 0),
    [brincadeiras],
  );

  async function adicionar(evento: FormEvent) {
    evento.preventDefault();
    const ok = await onAdicionar(nome, url);
    if (ok) {
      setNome("");
      setUrl("");
    }
  }

  return (
    <section className="cartao bloco" id="brincadeiras">
      <h2 className="titulo-secao">
        <TituloComIcone icone="brincadeiras">Brincadeiras</TituloComIcone>
      </h2>
      <p className="ajuda">
        {somenteLeitura
          ? "As brincadeiras deste evento ficam só para consulta."
          : "Cole um link e vote nas que o grupo quer lembrar de fazer."}
      </p>
      {somenteLeitura ? null : (
      <details className="recolhido">
        <summary>Adicionar brincadeira</summary>
        <form className="mini-form" onSubmit={adicionar}>
          <div className="campo">
            <label htmlFor="nome-brincadeira">Nome da brincadeira</label>
            <input
              id="nome-brincadeira"
              type="text"
              value={nome}
              onChange={(evento) => setNome(evento.target.value)}
              required
              maxLength={80}
              placeholder="Mímica"
            />
          </div>
          <div className="campo">
            <label htmlFor="url-brincadeira">Link</label>
            <input
              id="url-brincadeira"
              type="text"
              inputMode="url"
              value={url}
              onChange={(evento) => setUrl(evento.target.value)}
              required
              maxLength={500}
              placeholder="youtube.com/..."
            />
          </div>
          <button className="botao botao-secundario" type="submit" disabled={enviando}>
            Adicionar brincadeira
          </button>
        </form>
      </details>
      )}

      {brincadeiras.length === 0 ? (
        <p className="vazio">Nenhuma brincadeira ainda.</p>
      ) : (
        <div className="pilha">
          {brincadeiras.map((brincadeira) => {
            const lembrar = maisVotos > 0 && brincadeira.votos === maisVotos;
            const podeRemover = !somenteLeitura && (organizador || brincadeira.criadaPor?.id === eu.id);
            const votosTexto =
              brincadeira.votos === 0
                ? "Nenhum voto ainda"
                : brincadeira.votos === 1
                  ? "1 voto"
                  : `${brincadeira.votos} votos`;

            return (
              <article key={brincadeira.id} className={lembrar ? "item item-lembrar" : "item"}>
                <div className="brincadeira-topo">
                  <h3>{brincadeira.nome}</h3>
                  <IconeOrigem origem={brincadeira.origem} />
                </div>
                {lembrar ? <p className="lembrar">Mais votada · lembrar de fazer</p> : null}
                {brincadeira.criadaPor ? (
                  <p className="ajuda quem-sou">
                    <AvatarClay id={brincadeira.criadaPor.id} nome={brincadeira.criadaPor.nome} tamanho="sm" />
                    Colocou: {brincadeira.criadaPor.nome}
                    {brincadeira.criadaPor.id === eu.id ? " · você" : ""}
                  </p>
                ) : null}
                <p className="votos-brincadeira">
                  {votosTexto}
                  {brincadeira.votantes.length > 0
                    ? ` · ${brincadeira.votantes.map((pessoa) => pessoa.nome).join(", ")}`
                    : ""}
                </p>
                <div className="linha-acoes">
                  <a
                    className="botao-mini"
                    href={brincadeira.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Abrir link
                  </a>
                  {somenteLeitura ? null : (
                  <button
                    className="botao-mini"
                    type="button"
                    disabled={enviando}
                    onClick={() => void onVotar(brincadeira.id, !brincadeira.euVotei)}
                  >
                    {brincadeira.euVotei ? "Tirar meu voto" : "Quero essa"}
                  </button>
                  )}
                  {podeRemover ? (
                    <button
                      className="botao-mini perigo"
                      type="button"
                      disabled={enviando}
                      onClick={() => setRemovendoId(brincadeira.id)}
                    >
                      Remover
                    </button>
                  ) : null}
                </div>
                {removendoId === brincadeira.id ? (
                  <div className="acoes">
                    <p className="ajuda">Essa brincadeira sai da lista, junto com os votos.</p>
                    <button
                      className="botao"
                      type="button"
                      disabled={enviando}
                      onClick={async () => {
                        await onRemover(brincadeira.id);
                        setRemovendoId(null);
                      }}
                    >
                      {enviando ? "Removendo…" : "Remover brincadeira"}
                    </button>
                    <button
                      className="botao botao-secundario"
                      type="button"
                      onClick={() => setRemovendoId(null)}
                    >
                      Manter brincadeira
                    </button>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
