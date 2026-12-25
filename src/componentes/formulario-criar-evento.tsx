"use client";

import { FormEvent, useState } from "react";
import {
  AREAS_RAPIDAS,
  ITENS_CHURRASCO,
  ITENS_CHURRASCO_INICIAIS,
  nomeItemChurrasco,
  temAlgumaArea,
  type AreasEvento,
} from "@/lib/areas-evento";
import { CAMPOS_QUANDO_VAZIOS, CamposQuando, type CamposQuandoValor } from "@/componentes/campos-quando";
import { IconeClay, TextoComIcone } from "@/componentes/icone-clay";
import type { PrecosChurrasco } from "@/lib/churrasco";
import type { EventoResumo } from "@/lib/tipos";

const AREAS_ESCOLHA: { id: keyof AreasEvento; nome: string; ajuda: string }[] = [
  { id: "pessoas", nome: "Pessoas", ajuda: "Quem vai e quem organiza." },
  { id: "compras", nome: "Compras", ajuda: "O que precisa comprar." },
  { id: "tarefas", nome: "Tarefas", ajuda: "O que alguém precisa fazer." },
  { id: "brincadeiras", nome: "Brincadeiras", ajuda: "Links para o grupo votar." },
  { id: "churrasco", nome: "Churrasco", ajuda: "Carnes, acompanhamentos e o cálculo." },
];

type Etapa = "nome" | "quando" | "caminho" | "areas" | "churrasco";

export function FormularioCriarEvento({
  onCancelar,
  onCriado,
}: {
  onCancelar: () => void;
  onCriado: (evento: EventoResumo) => void;
}) {
  const [etapa, setEtapa] = useState<Etapa>("nome");
  const [nomeEvento, setNomeEvento] = useState("");
  const [quando, setQuando] = useState<CamposQuandoValor>(CAMPOS_QUANDO_VAZIOS);
  const [areas, setAreas] = useState<AreasEvento>({
    pessoas: true,
    compras: false,
    tarefas: false,
    brincadeiras: false,
    churrasco: false,
  });
  const [itens, setItens] = useState<(keyof PrecosChurrasco)[]>(ITENS_CHURRASCO_INICIAIS);
  const [pessoas, setPessoas] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  function marcarArea(id: keyof AreasEvento, ligada: boolean) {
    setAreas((atual) => {
      const proxima = { ...atual, [id]: ligada };
      if (id === "churrasco" && ligada) proxima.compras = true;
      if (id === "compras" && !ligada) proxima.churrasco = false;
      return proxima;
    });
  }

  async function criar(areasFinais: AreasEvento, comChurrasco: boolean) {
    const nome = nomeEvento.trim();
    if (!nome) {
      setErro("Dê um nome ao evento.");
      setEtapa("nome");
      return;
    }
    if (!temAlgumaArea(areasFinais)) {
      setErro("Escolha pelo menos uma parte do evento.");
      return;
    }
    setErro("");
    setEnviando(true);
    try {
      const resposta = await fetch("/api/eventos", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          nomeEvento: nome,
          ...quando,
          areas: areasFinais,
          churrascoItens: comChurrasco ? itens : [],
          churrascoPessoas: comChurrasco && pessoas.trim() !== "" ? Number(pessoas) : null,
        }),
      });
      const dados = (await resposta.json()) as { erro?: string; evento?: EventoResumo };
      if (!resposta.ok || !dados.evento) {
        setErro(dados.erro ?? "Não foi possível criar o evento.");
        return;
      }
      onCriado(dados.evento);
    } catch {
      setErro("Não foi possível criar o evento.");
    } finally {
      setEnviando(false);
    }
  }

  function seguirNome(evento: FormEvent) {
    evento.preventDefault();
    if (!nomeEvento.trim()) {
      setErro("Dê um nome ao evento.");
      return;
    }
    setErro("");
    setEtapa("quando");
  }

  const titulo =
    etapa === "nome"
      ? "Nome do evento"
      : etapa === "quando"
        ? "Quando e onde"
        : etapa === "caminho"
          ? "Como criar"
          : etapa === "areas"
            ? "O que vai ter"
            : "Churrasco";
  const passo = etapa === "nome" ? 1 : etapa === "quando" ? 2 : etapa === "caminho" ? 3 : etapa === "areas" ? 4 : 5;

  return (
    <form
      className="cartao criar-evento"
      onSubmit={(evento) => {
        evento.preventDefault();
        if (etapa === "nome") seguirNome(evento);
        else if (etapa === "quando") setEtapa("caminho");
        else if (etapa === "areas") {
          if (!temAlgumaArea(areas)) {
            setErro("Escolha pelo menos uma parte do evento.");
            return;
          }
          setErro("");
          if (areas.churrasco) setEtapa("churrasco");
          else void criar(areas, false);
        } else if (etapa === "churrasco") {
          if (itens.length === 0) {
            setErro("Escolha pelo menos um item do churrasco.");
            return;
          }
          void criar(areas, true);
        }
      }}
    >
      <h2 className="titulo-secao">
        <IconeClay nome="festa" tamanho="sm" />
        Criar evento
      </h2>
      <p className="criar-evento-passo">Etapa {passo}</p>
      {etapa === "nome" ? null : <h3 className="criar-evento-etapa">{titulo}</h3>}
      {erro ? (
        <p className="erro" role="alert">
          {erro}
        </p>
      ) : null}

      <div className="criar-evento-etapa-corpo" key={etapa}>
      {etapa === "nome" ? (
        <div className="campo">
          <label htmlFor="nome-evento">Nome do evento</label>
          <input
            id="nome-evento"
            type="text"
            placeholder="Churrasco de domingo"
            value={nomeEvento}
            onChange={(evento) => setNomeEvento(evento.target.value)}
            maxLength={80}
          />
        </div>
      ) : null}

      {etapa === "quando" ? (
        <>
          <CamposQuando idPrefixo="criar" valor={quando} onChange={setQuando} />
          <p className="ajuda">Data, horário e local são opcionais.</p>
        </>
      ) : null}

      {etapa === "caminho" ? (
        <div className="criar-evento-caminhos">
          <p className="ajuda">Quem cria o evento vira o organizador. Dá para completar o resto depois.</p>
          <button
            className="botao"
            type="button"
            disabled={enviando}
            onClick={() => void criar(AREAS_RAPIDAS, false)}
          >
            <TextoComIcone icone="adicionar">{enviando ? "Criando…" : "Criar agora"}</TextoComIcone>
          </button>
          <p className="criar-evento-apoio">Cria só com Pessoas. O resto fica para depois.</p>
          <button className="criar-evento-escolha" type="button" onClick={() => setEtapa("areas")}>
            <strong>Escolher o que vai ter</strong>
            <span>Pessoas, compras, tarefas, brincadeiras ou churrasco.</span>
          </button>
        </div>
      ) : null}

      {etapa === "areas" ? (
        <div className="criar-evento-opcoes">
          {AREAS_ESCOLHA.map((area) => (
            <label key={area.id} className="opcao criar-evento-opcao">
              <input
                type="checkbox"
                checked={areas[area.id]}
                onChange={(evento) => marcarArea(area.id, evento.target.checked)}
              />
              <span>
                <strong>{area.nome}</strong>
                <span className="ajuda">{area.ajuda}</span>
              </span>
            </label>
          ))}
        </div>
      ) : null}

      {etapa === "churrasco" ? (
        <>
          <p className="ajuda">Marque o que entra na lista. A quantidade de pessoas pode ficar em branco.</p>
          <div className="criar-evento-opcoes">
            {ITENS_CHURRASCO.map((chave) => (
              <label key={chave} className="opcao criar-evento-opcao">
                <input
                  type="checkbox"
                  checked={itens.includes(chave)}
                  onChange={(evento) =>
                    setItens((atual) =>
                      evento.target.checked ? [...atual, chave] : atual.filter((item) => item !== chave),
                    )
                  }
                />
                <span>{nomeItemChurrasco(chave)}</span>
              </label>
            ))}
          </div>
          <div className="campo">
            <label htmlFor="churrasco-pessoas">Quantidade de pessoas</label>
            <input
              id="churrasco-pessoas"
              type="number"
              inputMode="numeric"
              min={1}
              max={300}
              placeholder="Opcional"
              value={pessoas}
              onChange={(evento) => setPessoas(evento.target.value)}
            />
          </div>
        </>
      ) : null}

      {etapa !== "caminho" ? (
        <button className="botao" type="submit" disabled={enviando}>
          <TextoComIcone icone="adicionar">
            {etapa === "areas" && !areas.churrasco
              ? enviando
                ? "Criando…"
                : "Criar evento"
              : etapa === "churrasco"
                ? enviando
                  ? "Criando…"
                  : "Criar evento"
                : "Continuar"}
          </TextoComIcone>
        </button>
      ) : null}

      </div>

      <div className="criar-evento-saidas">
        {etapa !== "nome" ? (
          <button
            className="criar-evento-saida"
            type="button"
            onClick={() => {
              setErro("");
              setEtapa(
                etapa === "quando"
                  ? "nome"
                  : etapa === "caminho"
                    ? "quando"
                    : etapa === "areas"
                      ? "caminho"
                      : "areas",
              );
            }}
          >
            Voltar
          </button>
        ) : (
          <span />
        )}
        <button className="criar-evento-saida" type="button" onClick={onCancelar}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
