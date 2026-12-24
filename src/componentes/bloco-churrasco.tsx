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
import { TextoComIcone, TituloComIcone } from "@/componentes/icone-clay";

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

function textoDaConta(plano: PlanoChurrasco): string {
  const partes = [
    plano.pessoas !== plano.pessoasLista
      ? `Cálculo para ${plano.pessoas} ${plano.pessoas === 1 ? "pessoa" : "pessoas"} · lista com ${plano.pessoasLista}`
      : `${plano.pessoas} ${plano.pessoas === 1 ? "pessoa" : "pessoas"} na lista`,
    plano.criancas > 0 ? `${plano.criancas} ${plano.criancas === 1 ? "criança" : "crianças"}` : "",
    plano.semCarne > 0 ? `${plano.semCarne} sem carne` : "",
    `${plano.bebemCerveja}% dos adultos bebem cerveja`,
  ];
  return partes.filter(Boolean).join(" · ");
}

function ContaChurrasco({ plano }: { plano: PlanoChurrasco }) {
  return (
    <div className="churrasco-conta">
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
                  <div className="conta-valores">
                    <span>
                      {formatarDinheiro(item.precoUnitario)} / {item.precoRotulo}
                    </span>
                    <strong>{formatarDinheiro(item.total)}</strong>
                  </div>
                </li>
              ))}
            </ul>
            {grupo.id === "bebidas" ? (
              <p className="total-linha">Total das bebidas: {formatarDinheiro(plano.totalBebidas)}</p>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export function BlocoChurrasco({
  plano,
  organizador,
  onSalvar,
  onLevarParaLista,
}: {
  plano: PlanoChurrasco;
  organizador: boolean;
  onSalvar: (pessoas: number, bebemCerveja: number, precos: PrecosChurrasco) => Promise<boolean>;
  onLevarParaLista: () => Promise<boolean>;
}) {
  const [pessoas, setPessoas] = useState(String(plano.pessoas));
  const [bebemCerveja, setBebemCerveja] = useState(String(plano.bebemCerveja));
  const [precos, setPrecos] = useState<PrecosChurrasco>(plano.precos);
  const [precosTexto, setPrecosTexto] = useState<Record<keyof PrecosChurrasco, string>>(() =>
    textoDosPrecos(plano.precos),
  );
  const [levandoLista, setLevandoLista] = useState(false);
  const [salvandoCalculo, setSalvandoCalculo] = useState(false);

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
    <section className="cartao bloco bloco-churrasco" id="churrasco">
      <h2 className="titulo-secao">
        <TituloComIcone icone="churrasco">Cálculo do churrasco</TituloComIcone>
      </h2>

      {plano.pessoas === 0 ? (
        <p className="vazio">Confirme presenças para calcular as compras.</p>
      ) : (
        <>
          <p className="ajuda churrasco-contexto">{textoDaConta(plano)}</p>
          <p className="total-geral">
            <span className="total-rotulo">Total aproximado</span>
            <strong>{formatarDinheiro(plano.totalGeral)}</strong>
            <span>{formatarDinheiro(plano.totalPorPessoa)} por pessoa</span>
          </p>
          <p className="ajuda churrasco-nota">
            Valores aproximados. Carne, bebida e mercado da região podem mudar.
          </p>

          {plano.listaDesatualizada ? (
            <p className="pendente" role="status">
              A lista de compras não bate com o cálculo atual. Atualize as quantidades.
            </p>
          ) : null}

          <details className="recolhido">
            <summary>Ver a conta</summary>
            <ContaChurrasco plano={plano} />
          </details>

          {organizador ? (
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
                {levandoLista
                  ? "Colocando na lista…"
                  : plano.listaDesatualizada
                    ? "Atualizar lista de compras"
                    : "Colocar na lista de compras"}
              </TextoComIcone>
            </button>
          ) : null}
        </>
      )}

      {organizador ? (
        <details className="recolhido">
          <summary>Ajustar cálculo e preços</summary>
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
            <div className="precos-churrasco">
              <h3>Preços aproximados</h3>
              <p className="ajuda">Ajuste com o valor da sua região.</p>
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
            <button className="botao botao-secundario" type="submit" disabled={salvandoCalculo}>
              <TextoComIcone icone="salvar">{salvandoCalculo ? "Atualizando…" : "Atualizar cálculo"}</TextoComIcone>
            </button>
          </form>
        </details>
      ) : null}
    </section>
  );
}
