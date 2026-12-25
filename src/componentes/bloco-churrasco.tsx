"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  formatarDinheiro,
  NOME_PRECO,
  PRECOS_PADRAO,
  ROTULO_PRECO,
  type PlanoChurrasco,
  type PrecosChurrasco,
} from "@/lib/churrasco";
import { dinheiroDaMascara, mascaraDinheiro } from "@/lib/dinheiro";
import { IconeClay, TextoComIcone, TituloComIcone } from "@/componentes/icone-clay";
import { useIdioma } from "@/componentes/provedor-idioma";
import type { Idioma } from "@/lib/idioma";
import { nomeCalculoExibido, nomeChurrasco, textoQuantidadeCalculo, type Textos } from "@/lib/textos";

function textoDosPrecos(precos: PrecosChurrasco): Record<keyof PrecosChurrasco, string> {
  return Object.fromEntries(
    (Object.keys(precos) as (keyof PrecosChurrasco)[]).map((chave) => [chave, mascaraDinheiro(precos[chave])]),
  ) as Record<keyof PrecosChurrasco, string>;
}

function grupos(textos: Textos): { id: PlanoChurrasco["itens"][number]["grupo"]; titulo: string }[] {
  return [
    { id: "carnes", titulo: textos.carnes },
    { id: "acompanhamentos", titulo: textos.acompanhamentos },
    { id: "bebidas", titulo: textos.bebidas },
    { id: "apoio", titulo: textos.apoioChurrasco },
  ];
}

function partesDaConta(plano: PlanoChurrasco, textos: Textos): string[] {
  return [
    plano.pessoas !== plano.pessoasLista
      ? `${plano.pessoas} ${plano.pessoas === 1 ? textos.pessoa : textos.pessoasPlural} · ${textos.listaCom(plano.pessoasLista)}`
      : `${plano.pessoas} ${plano.pessoas === 1 ? textos.pessoa : textos.pessoasPlural}`,
    plano.criancas > 0 ? `${plano.criancas} ${plano.criancas === 1 ? textos.crianca : textos.criancas}` : "",
    plano.semCarne > 0 ? `${plano.semCarne} ${textos.semCarne}` : "",
    plano.bebemCerveja > 0 ? textos.bebemCerveja(plano.bebemCerveja) : textos.semCerveja,
  ].filter(Boolean);
}

function textoPendencia(
  semTag: boolean,
  itensSemPreco: number,
  organizador: boolean,
  textos: Textos,
): { titulo: string; detalhe: string } {
  if (semTag) {
    return {
      titulo: textos.semTagChurrasco,
      detalhe: organizador ? textos.toqueMarcarTag : textos.toqueVerLista,
    };
  }
  return {
    titulo: textos.itensSemPreco(itensSemPreco),
    detalhe: organizador ? textos.toqueColocarPreco : textos.toqueVerItens,
  };
}

function seloFechado(
  plano: PlanoChurrasco,
  listaVazia: boolean,
  textos: Textos,
): { texto: string; tom: "pendente" | "total" } {
  if (plano.pessoas === 0) return { texto: textos.faltaPresenca, tom: "pendente" };
  if (listaVazia) return { texto: formatarDinheiro(plano.totalGeral), tom: "total" };
  if (plano.itensMarcados === 0) return { texto: textos.semTagCurto, tom: "pendente" };
  if (plano.itensSemPreco === plano.itensMarcados) {
    return { texto: textos.semPrecoN(plano.itensSemPreco), tom: "pendente" };
  }
  if (plano.itensSemPreco > 0) {
    return {
      texto: `${formatarDinheiro(plano.totalGeral)} · ${textos.semPrecoN(plano.itensSemPreco)}`,
      tom: "pendente",
    };
  }
  return { texto: formatarDinheiro(plano.totalGeral), tom: "total" };
}

function QuantidadesChurrasco({ plano, idioma, textos }: { plano: PlanoChurrasco; idioma: Idioma; textos: Textos }) {
  return (
    <div className="churrasco-quantidades">
      {grupos(textos).map((grupo) => {
        const itens = plano.itens.filter((item) => item.grupo === grupo.id);
        if (itens.length === 0) return null;
        return (
          <div key={grupo.id} className="grupo-churrasco">
            <h3>{grupo.titulo}</h3>
            <ul className="conta-lista">
              {itens.map((item) => (
                <li key={item.chave}>
                  <div>
                    <strong>{nomeCalculoExibido(item.nome, idioma)}</strong>
                    <span>{textoQuantidadeCalculo(item.quantidadeTexto, idioma)}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

export function BlocoChurrasco({
  plano,
  organizador,
  listaVazia,
  onSalvar,
  onLevarParaLista,
  onVerItensChurrasco,
}: {
  plano: PlanoChurrasco;
  organizador: boolean;
  listaVazia: boolean;
  onSalvar: (pessoas: number, bebemCerveja: number, precos: PrecosChurrasco) => Promise<boolean>;
  onLevarParaLista: () => Promise<boolean>;
  onVerItensChurrasco?: () => void;
}) {
  const { idioma, textos } = useIdioma();
  const [pessoas, setPessoas] = useState(String(plano.pessoas));
  const [bebemCerveja, setBebemCerveja] = useState(String(plano.bebemCerveja));
  const [precos, setPrecos] = useState<PrecosChurrasco>(plano.precos);
  const [precosTexto, setPrecosTexto] = useState<Record<keyof PrecosChurrasco, string>>(() =>
    textoDosPrecos(plano.precos),
  );
  const [levandoLista, setLevandoLista] = useState(false);
  const [salvandoCalculo, setSalvandoCalculo] = useState(false);
  const [aberto, setAberto] = useState(true);
  const mostrarSugestoes = listaVazia && plano.pessoas > 0;
  const semTag = !listaVazia && plano.itensMarcados === 0;
  const todosSemPreco = plano.itensMarcados > 0 && plano.itensSemPreco === plano.itensMarcados;
  const mostrarTotal = listaVazia || (plano.itensMarcados > 0 && !todosSemPreco);
  const itensComPreco = plano.itensMarcados - plano.itensSemPreco;
  const selo = seloFechado(plano, listaVazia, textos);
  const pendencia = textoPendencia(semTag, plano.itensSemPreco, organizador, textos);
  const mostrarPendencia = !listaVazia && (semTag || plano.itensSemPreco > 0);

  useEffect(() => {
    setPessoas(String(plano.pessoas));
    setBebemCerveja(String(plano.bebemCerveja));
    setPrecos(plano.precos);
    setPrecosTexto(textoDosPrecos(plano.precos));
  }, [plano]);

  async function salvar(evento: FormEvent) {
    evento.preventDefault();
    setSalvandoCalculo(true);
    try {
      await onSalvar(Number(pessoas), Number(bebemCerveja), precos);
    } finally {
      setSalvandoCalculo(false);
    }
  }

  const rotuloPreco = (chave: keyof PrecosChurrasco) => {
    if (idioma !== "en") return ROTULO_PRECO[chave];
    if (ROTULO_PRECO[chave] === "unidade") return "unit";
    if (ROTULO_PRECO[chave] === "lata") return "can";
    if (ROTULO_PRECO[chave].startsWith("garrafa")) return ROTULO_PRECO[chave].replace("garrafa", "bottle").replace("1,5", "1.5");
    if (ROTULO_PRECO[chave].startsWith("saco")) return ROTULO_PRECO[chave].replace("saco", "bag");
    return ROTULO_PRECO[chave];
  };

  return (
    <section
      className={`bloco-churrasco churrasco-interno${aberto ? "" : " churrasco-fechado"}`}
      id="churrasco"
    >
      <h3 className="titulo-secao">
        <button
          className="churrasco-cabeca"
          type="button"
          aria-expanded={aberto}
          aria-controls="churrasco-conteudo"
          onClick={() => setAberto((atual) => !atual)}
        >
          <TituloComIcone icone="churrasco">{textos.calculoChurrasco}</TituloComIcone>
          {aberto ? null : (
            <span className={`churrasco-selo churrasco-selo-${selo.tom}`}>{selo.texto}</span>
          )}
        </button>
      </h3>

      {aberto ? (
        <div id="churrasco-conteudo">
          {plano.pessoas === 0 ? (
            <p className="vazio">{textos.confirmePresencas}</p>
          ) : (
            <>
              <p className="ajuda churrasco-contexto">{partesDaConta(plano, textos).join(" · ")}</p>

              {mostrarSugestoes ? (
                <p className="ajuda churrasco-fluxo">{textos.quantidadesFora}</p>
              ) : null}

              {mostrarSugestoes ? <QuantidadesChurrasco plano={plano} idioma={idioma} textos={textos} /> : null}

              {mostrarPendencia ? (
                onVerItensChurrasco ? (
                  <button
                    className="pendente churrasco-pendencia"
                    type="button"
                    onClick={onVerItensChurrasco}
                  >
                    <IconeClay nome="aviso" tamanho="sm" />
                    <span>
                      <strong>{pendencia.titulo}</strong>
                      <span className="churrasco-pendencia-detalhe">{pendencia.detalhe}</span>
                    </span>
                  </button>
                ) : (
                  <p className="pendente churrasco-pendencia" role="status">
                    <IconeClay nome="aviso" tamanho="sm" />
                    <span>
                      <strong>{pendencia.titulo}</strong>
                      <span className="churrasco-pendencia-detalhe">{pendencia.detalhe}</span>
                    </span>
                  </p>
                )
              ) : null}

              {mostrarTotal ? (
                <p className="total-geral">
                  <span className="total-rotulo">
                    {listaVazia
                      ? textos.estimativa
                      : plano.itensSemPreco > 0
                        ? textos.totalParcial
                        : textos.totalChurrasco}
                  </span>
                  <strong>{formatarDinheiro(plano.totalGeral)}</strong>
                  <span>
                    {textos.cercaDe(formatarDinheiro(plano.totalPorPessoa))}
                    {!listaVazia && itensComPreco > 0
                      ? ` · ${itensComPreco} ${itensComPreco === 1 ? textos.itemComPreco : textos.itensComPreco}`
                      : ""}
                  </span>
                </p>
              ) : null}

              {mostrarTotal ? (
                <p className="ajuda churrasco-nota">
                  {listaVazia ? textos.notaEstimativa : textos.notaSoma}
                </p>
              ) : null}

              {organizador && listaVazia ? (
                <button
                  className="botao"
                  type="button"
                  disabled={levandoLista}
                  onClick={() => {
                    setLevandoLista(true);
                    void onLevarParaLista().finally(() => setLevandoLista(false));
                  }}
                >
                  <TextoComIcone icone="compras">
                    {levandoLista ? textos.colocandoLista : textos.colocarNaLista}
                  </TextoComIcone>
                </button>
              ) : null}

              {!organizador && listaVazia ? (
                <p className="ajuda">{textos.organizaColoca}</p>
              ) : null}
            </>
          )}

          {organizador ? (
            <details className="recolhido">
              <summary>{textos.ajustarCalculo}</summary>
              <form className="mini-form ajuste-churrasco" onSubmit={salvar}>
                <div className="campo">
                  <label htmlFor="churrasco-pessoas">{textos.calcularPessoas}</label>
                  <input
                    id="churrasco-pessoas"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={300}
                    value={pessoas}
                    onChange={(evento) => setPessoas(evento.target.value)}
                    required
                  />
                  <p className="ajuda">{textos.ajudaCalculoPessoas}</p>
                </div>
                <div className="campo">
                  <label htmlFor="churrasco-cerveja">{textos.porcentagemCerveja}</label>
                  <input
                    id="churrasco-cerveja"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={100}
                    value={bebemCerveja}
                    onChange={(evento) => setBebemCerveja(evento.target.value)}
                    required
                  />
                </div>
                {listaVazia ? (
                  <div className="precos-churrasco">
                    <h3>{textos.precosListaVazia}</h3>
                    <p className="ajuda">{textos.ajudaPrecos}</p>
                    <div className="precos-grade">
                      {(Object.keys(PRECOS_PADRAO) as (keyof PrecosChurrasco)[]).map((chave) => (
                        <div className="campo" key={chave}>
                          <label htmlFor={`preco-${chave}`}>
                            {nomeChurrasco(chave, idioma, NOME_PRECO[chave])} · {rotuloPreco(chave)}
                          </label>
                          <input
                            id={`preco-${chave}`}
                            type="text"
                            inputMode="decimal"
                            value={precosTexto[chave]}
                            onChange={(evento) => {
                              const texto = mascaraDinheiro(evento.target.value);
                              setPrecosTexto((atual) => ({ ...atual, [chave]: texto }));
                              setPrecos((atual) => ({ ...atual, [chave]: dinheiroDaMascara(texto) }));
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
                <button className="botao botao-secundario" type="submit" disabled={salvandoCalculo}>
                  <TextoComIcone icone="salvar">{salvandoCalculo ? textos.atualizando : textos.atualizarCalculo}</TextoComIcone>
                </button>
              </form>
            </details>
          ) : null}
        </div>
      ) : (
        <div id="churrasco-conteudo" hidden />
      )}
    </section>
  );
}
