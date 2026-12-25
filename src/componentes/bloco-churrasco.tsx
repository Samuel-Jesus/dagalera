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

function textoDosPrecos(precos: PrecosChurrasco): Record<keyof PrecosChurrasco, string> {
  return Object.fromEntries(
    (Object.keys(precos) as (keyof PrecosChurrasco)[]).map((chave) => [chave, mascaraDinheiro(precos[chave])]),
  ) as Record<keyof PrecosChurrasco, string>;
}

const GRUPOS: { id: PlanoChurrasco["itens"][number]["grupo"]; titulo: string }[] = [
  { id: "carnes", titulo: "Carnes" },
  { id: "acompanhamentos", titulo: "Acompanhamentos" },
  { id: "bebidas", titulo: "Bebidas" },
  { id: "apoio", titulo: "Carvão, gelo e sal" },
];

function partesDaConta(plano: PlanoChurrasco): string[] {
  return [
    plano.pessoas !== plano.pessoasLista
      ? `${plano.pessoas} ${plano.pessoas === 1 ? "pessoa" : "pessoas"} · lista com ${plano.pessoasLista}`
      : `${plano.pessoas} ${plano.pessoas === 1 ? "pessoa" : "pessoas"}`,
    plano.criancas > 0 ? `${plano.criancas} ${plano.criancas === 1 ? "criança" : "crianças"}` : "",
    plano.semCarne > 0 ? `${plano.semCarne} sem carne` : "",
    plano.bebemCerveja > 0 ? `${plano.bebemCerveja}% bebem cerveja` : "sem cerveja",
  ].filter(Boolean);
}

function textoSemPreco(quantidade: number): string {
  return quantidade === 1 ? "1 item sem preço" : `${quantidade} itens sem preço`;
}

function textoPendencia(
  semTag: boolean,
  itensSemPreco: number,
  organizador: boolean,
): { titulo: string; detalhe: string } {
  if (semTag) {
    return {
      titulo: "Nenhum item com a tag Churrasco",
      detalhe: organizador ? "Toque para marcar a tag e o preço." : "Toque para ver a lista.",
    };
  }
  return {
    titulo: textoSemPreco(itensSemPreco),
    detalhe: organizador ? "Toque para colocar o preço na lista." : "Toque para ver os itens.",
  };
}

function seloFechado(
  plano: PlanoChurrasco,
  listaVazia: boolean,
): { texto: string; tom: "pendente" | "total" } {
  if (plano.pessoas === 0) return { texto: "Falta presença", tom: "pendente" };
  if (listaVazia) return { texto: formatarDinheiro(plano.totalGeral), tom: "total" };
  if (plano.itensMarcados === 0) return { texto: "Sem tag Churrasco", tom: "pendente" };
  if (plano.itensSemPreco === plano.itensMarcados) {
    return {
      texto: plano.itensSemPreco === 1 ? "1 sem preço" : `${plano.itensSemPreco} sem preço`,
      tom: "pendente",
    };
  }
  if (plano.itensSemPreco > 0) {
    return {
      texto: `${formatarDinheiro(plano.totalGeral)} · ${plano.itensSemPreco} sem preço`,
      tom: "pendente",
    };
  }
  return { texto: formatarDinheiro(plano.totalGeral), tom: "total" };
}

function QuantidadesChurrasco({ plano }: { plano: PlanoChurrasco }) {
  return (
    <div className="churrasco-quantidades">
      {GRUPOS.map((grupo) => {
        const itens = plano.itens.filter((item) => item.grupo === grupo.id);
        if (itens.length === 0) return null;
        return (
          <div key={grupo.id} className="grupo-churrasco">
            <h3>{grupo.titulo}</h3>
            <ul className="conta-lista">
              {itens.map((item) => (
                <li key={item.chave}>
                  <div>
                    <strong>{item.nome}</strong>
                    <span>{item.quantidadeTexto}</span>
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
  const selo = seloFechado(plano, listaVazia);
  const pendencia = textoPendencia(semTag, plano.itensSemPreco, organizador);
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
          <TituloComIcone icone="churrasco">Cálculo do churrasco</TituloComIcone>
          {aberto ? null : (
            <span className={`churrasco-selo churrasco-selo-${selo.tom}`}>{selo.texto}</span>
          )}
        </button>
      </h3>

      {aberto ? (
        <div id="churrasco-conteudo">
          {plano.pessoas === 0 ? (
            <p className="vazio">Confirme presenças para calcular as compras.</p>
          ) : (
            <>
              <p className="ajuda churrasco-contexto">{partesDaConta(plano).join(" · ")}</p>

              {mostrarSugestoes ? (
                <p className="ajuda churrasco-fluxo">
                  Estas quantidades ainda não estão na lista. Quem organiza coloca carnes e bebidas na lista
                  de compras, com preço e a tag Churrasco.
                </p>
              ) : null}

              {mostrarSugestoes ? <QuantidadesChurrasco plano={plano} /> : null}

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
                      ? "Estimativa das compras"
                      : plano.itensSemPreco > 0
                        ? "Total parcial"
                        : "Total dos itens de churrasco"}
                  </span>
                  <strong>{formatarDinheiro(plano.totalGeral)}</strong>
                  <span>
                    cerca de {formatarDinheiro(plano.totalPorPessoa)} por pessoa
                    {!listaVazia && itensComPreco > 0
                      ? ` · ${itensComPreco} ${itensComPreco === 1 ? "item com preço" : "itens com preço"}`
                      : ""}
                  </span>
                </p>
              ) : null}

              {mostrarTotal ? (
                <p className="ajuda churrasco-nota">
                  {listaVazia
                    ? "Valor aproximado, com preço de mercado. Não é o valor do caixa."
                    : "Soma preço e quantidade dos itens com a tag Churrasco. Não é o valor do caixa."}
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
                    {levandoLista ? "Colocando na lista…" : "Colocar carnes e bebidas na lista"}
                  </TextoComIcone>
                </button>
              ) : null}

              {!organizador && listaVazia ? (
                <p className="ajuda">Quem organiza coloca essas quantidades nesta lista de compras.</p>
              ) : null}
            </>
          )}

          {organizador ? (
            <details className="recolhido">
              <summary>Ajustar cálculo</summary>
              <form className="mini-form ajuste-churrasco" onSubmit={salvar}>
                <div className="campo">
                  <label htmlFor="churrasco-pessoas">Calcular para quantas pessoas</label>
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
                  <p className="ajuda">
                    Se o número for o da lista, o cálculo acompanha quem confirmar depois. Pessoa a mais
                    entra como adulto que come carne.
                  </p>
                </div>
                <div className="campo">
                  <label htmlFor="churrasco-cerveja">Porcentagem dos adultos que bebem cerveja</label>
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
                    <h3>Preços para a lista vazia</h3>
                    <p className="ajuda">
                      Estes valores entram nos itens só quando a lista ainda está vazia. Depois, o preço fica
                      em cada item.
                    </p>
                    <div className="precos-grade">
                      {(Object.keys(PRECOS_PADRAO) as (keyof PrecosChurrasco)[]).map((chave) => (
                        <div className="campo" key={chave}>
                          <label htmlFor={`preco-${chave}`}>
                            {NOME_PRECO[chave]} · {ROTULO_PRECO[chave]}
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
                  <TextoComIcone icone="salvar">{salvandoCalculo ? "Atualizando…" : "Atualizar cálculo"}</TextoComIcone>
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
