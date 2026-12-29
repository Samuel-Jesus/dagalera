"use client";

import { FormEvent, useMemo, useState } from "react";
import { GavetaFormulario } from "@/componentes/evento/gaveta-formulario";
import { IconeClay, TextoComIcone, TituloComIcone } from "@/componentes/icone-clay";
import { AvatarClay } from "@/componentes/avatar-clay";
import { IconeOrigem } from "@/componentes/icone-origem";
import { useIdioma } from "@/componentes/provedor-idioma";
import type { BrincadeiraPublica, PessoaPublica } from "@/lib/tipos";

export function BlocoBrincadeiras({
  brincadeiras,
  eu,
  organizador,
  somenteLeitura = false,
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
  const { textos } = useIdioma();
  const [nome, setNome] = useState("");
  const [url, setUrl] = useState("");
  const [adicionando, setAdicionando] = useState(false);
  const [adicionandoOcupado, setAdicionandoOcupado] = useState(false);
  const [ocupados, setOcupados] = useState<string[]>([]);
  const [removendoId, setRemovendoId] = useState<string | null>(null);

  function estaOcupado(id: string) {
    return ocupados.includes(id);
  }

  async function comBrincadeira(id: string, acao: () => Promise<void>) {
    setOcupados((atuais) => (atuais.includes(id) ? atuais : [...atuais, id]));
    try {
      await acao();
    } finally {
      setOcupados((atuais) => atuais.filter((atual) => atual !== id));
    }
  }
  const maisVotos = useMemo(
    () => brincadeiras.reduce((maior, item) => Math.max(maior, item.votos), 0),
    [brincadeiras],
  );

  async function adicionar(evento: FormEvent) {
    evento.preventDefault();
    setAdicionandoOcupado(true);
    let ok = false;
    try {
      ok = await onAdicionar(nome, url);
    } finally {
      setAdicionandoOcupado(false);
    }
    if (ok) {
      setNome("");
      setUrl("");
      setAdicionando(false);
    }
  }

  const semVoto = brincadeiras.filter((item) => item.votos === 0).length;
  const totalVotos = brincadeiras.reduce((soma, item) => soma + item.votos, 0);

  return (
    <section className="cartao bloco" id="brincadeiras">
      <div className="secao-cabeca">
        <h2 className="titulo-secao">
          <TituloComIcone icone="brincadeiras">{textos.brincadeiras}</TituloComIcone>
        </h2>
        {somenteLeitura ? null : (
          <button
            className="botao-mini botao-assumir botao-abre-gaveta"
            type="button"
            aria-expanded={adicionando}
            aria-controls="form-brincadeira"
            aria-label={textos.adicionarBrincadeira}
            onClick={() => setAdicionando(true)}
          >
            <TextoComIcone icone="adicionar">{textos.adicionar}</TextoComIcone>
          </button>
        )}
      </div>
      {somenteLeitura ? (
        <p className="ajuda ajuda-brincadeiras">{textos.brincadeirasConsulta}</p>
      ) : null}
      {somenteLeitura ? null : (
        <GavetaFormulario
          aberto={adicionando}
          tituloId="titulo-form-brincadeira"
          titulo={textos.adicionarBrincadeira}
          icone="brincadeiras"
          onFechar={() => setAdicionando(false)}
        >
          <form id="form-brincadeira" className="mini-form" onSubmit={adicionar}>
            <div className="campo">
              <label htmlFor="nome-brincadeira">{textos.nomeBrincadeira}</label>
              <input
                id="nome-brincadeira"
                type="text"
                value={nome}
                onChange={(evento) => setNome(evento.target.value)}
                required
                maxLength={80}
                placeholder={textos.placeholderBrincadeira}
                autoFocus
              />
            </div>
            <div className="campo">
              <label htmlFor="url-brincadeira">{textos.link}</label>
              <input
                id="url-brincadeira"
                type="text"
                inputMode="url"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={url}
                onChange={(evento) => setUrl(evento.target.value)}
                required
                maxLength={500}
                placeholder="youtube.com/..."
              />
            </div>
            <button className="botao botao-secundario" type="submit" disabled={adicionandoOcupado}>
              <TextoComIcone icone="adicionar">{adicionandoOcupado ? textos.adicionando : textos.adicionarBrincadeira}</TextoComIcone>
            </button>
          </form>
        </GavetaFormulario>
      )}

      {brincadeiras.length === 0 ? (
        <div className="vazio-brincadeiras">
          <p>{textos.nenhumaBrincadeira}</p>
          {somenteLeitura ? null : (
            <p className="ajuda">{textos.ajudaBrincadeiraVazia}</p>
          )}
        </div>
      ) : (
        <>
          <p className="lista-resumo">
            <span className="lista-resumo-item">
              <strong>{brincadeiras.length}</strong> {brincadeiras.length === 1 ? textos.brincadeira : textos.brincadeirasPlural}
            </span>
            <span className={`lista-resumo-item ${semVoto > 0 ? "lista-resumo-falta" : "lista-resumo-ok"}`}>
              <strong>{semVoto > 0 ? semVoto : totalVotos}</strong>{" "}
              {semVoto > 0 ? textos.semVoto : totalVotos === 1 ? textos.voto : textos.votos}
            </span>
          </p>
          <div className="pilha">
            {brincadeiras.map((brincadeira) => {
              const lembrar = maisVotos > 0 && brincadeira.votos === maisVotos;
              const podeRemover = !somenteLeitura && (organizador || brincadeira.criadaPor?.id === eu.id);

              return (
                <article key={brincadeira.id} className={lembrar ? "item item-brincadeira item-lembrar" : "item item-brincadeira"}>
                  <div className="brincadeira-topo">
                    <h3>{brincadeira.nome}</h3>
                    <IconeOrigem origem={brincadeira.origem} />
                  </div>
                  {lembrar ? <p className="brincadeira-lembrar">{textos.maisVotada}</p> : null}
                  {brincadeira.criadaPor ? (
                    <p className="ajuda quem-sou brincadeira-quem">
                      <AvatarClay id={brincadeira.criadaPor.id} nome={brincadeira.criadaPor.nome} tamanho="sm" />
                      {textos.colocouDe(brincadeira.criadaPor.nome)}
                      {brincadeira.criadaPor.id === eu.id ? ` · ${textos.voce}` : ""}
                    </p>
                  ) : null}
                  <p className={brincadeira.votos === 0 ? "brincadeira-votos brincadeira-votos-falta" : "brincadeira-votos"}>
                    <strong>{brincadeira.votos}</strong>{" "}
                    {brincadeira.votos === 1 ? textos.voto : textos.votos}
                    {brincadeira.votantes.length > 0 ? (
                      <span className="brincadeira-votantes">
                        {brincadeira.votantes.map((pessoa) => pessoa.nome).join(", ")}
                      </span>
                    ) : null}
                  </p>
                  <div className="linha-acoes brincadeira-acoes">
                    <a
                      className="botao-mini"
                      href={brincadeira.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${textos.abrirLink} ${brincadeira.nome}`}
                    >
                      <TextoComIcone icone="abrirLink">{textos.abrirLink}</TextoComIcone>
                    </a>
                    {somenteLeitura ? null : (
                      <button
                        className={brincadeira.euVotei ? "botao-mini botao-mini-quiet" : "botao-mini botao-assumir"}
                        type="button"
                        disabled={estaOcupado(brincadeira.id)}
                        aria-label={`${brincadeira.euVotei ? textos.tirarVoto : textos.queroEssa} ${brincadeira.nome}`}
                        onClick={() => void comBrincadeira(brincadeira.id, () => onVotar(brincadeira.id, !brincadeira.euVotei))}
                      >
                        <TextoComIcone icone={brincadeira.euVotei ? "sair" : "voto"}>
                          {brincadeira.euVotei ? textos.tirarVoto : textos.queroEssa}
                        </TextoComIcone>
                      </button>
                    )}
                    {podeRemover ? (
                      <button
                        className="botao-mini botao-mini-quiet perigo botao-mini-icone"
                        type="button"
                        aria-label={`${textos.remover} ${brincadeira.nome}`}
                        aria-expanded={removendoId === brincadeira.id}
                        disabled={estaOcupado(brincadeira.id)}
                        onClick={() => setRemovendoId(brincadeira.id)}
                      >
                        <IconeClay nome="remover" tamanho="sm" />
                      </button>
                    ) : null}
                  </div>
                  {removendoId === brincadeira.id ? (
                    <div className="acoes">
                      <p className="ajuda">{textos.brincadeiraSai}</p>
                      <button
                        className="botao"
                        type="button"
                        disabled={estaOcupado(brincadeira.id)}
                        onClick={() =>
                          void comBrincadeira(brincadeira.id, async () => {
                            await onRemover(brincadeira.id);
                            setRemovendoId(null);
                          })
                        }
                      >
                        <TextoComIcone icone="remover">
                          {estaOcupado(brincadeira.id) ? textos.removendo : textos.removerBrincadeira}
                        </TextoComIcone>
                      </button>
                      <button
                        className="botao botao-secundario"
                        type="button"
                        onClick={() => setRemovendoId(null)}
                      >
                        {textos.manterBrincadeira}
                      </button>
                    </div>
                  ) : null}
                </article>
              );
            })}
        </div>
        </>
      )}
    </section>
  );
}
