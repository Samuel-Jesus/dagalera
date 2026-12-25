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
import { useIdioma } from "@/componentes/provedor-idioma";
import type { PrecosChurrasco } from "@/lib/churrasco";
import { nomeChurrasco } from "@/lib/textos";
import type { EventoResumo } from "@/lib/tipos";
import { traduzirErro } from "@/lib/traduzir-erro";

type Etapa = "nome" | "quando" | "caminho" | "areas" | "churrasco";

export function FormularioCriarEvento({
  onCancelar,
  onCriado,
}: {
  onCancelar: () => void;
  onCriado: (evento: EventoResumo) => void;
}) {
  const { idioma, textos } = useIdioma();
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

  const areasEscolha: { id: keyof AreasEvento; nome: string; ajuda: string }[] = [
    { id: "pessoas", nome: textos.pessoas, ajuda: textos.ajudaPessoas },
    { id: "compras", nome: textos.compras, ajuda: textos.ajudaCompras },
    { id: "tarefas", nome: textos.tarefas, ajuda: textos.ajudaTarefas },
    { id: "brincadeiras", nome: textos.brincadeiras, ajuda: textos.ajudaBrincadeiras },
    { id: "churrasco", nome: textos.churrasco, ajuda: textos.ajudaChurrasco },
  ];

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
      setErro(textos.deUmNome);
      setEtapa("nome");
      return;
    }
    if (!temAlgumaArea(areasFinais)) {
      setErro(textos.escolhaParte);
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
        setErro(dados.erro ?? textos.falhaCriar);
        return;
      }
      onCriado(dados.evento);
    } catch {
      setErro(textos.falhaCriar);
    } finally {
      setEnviando(false);
    }
  }

  function seguirNome(evento: FormEvent) {
    evento.preventDefault();
    if (!nomeEvento.trim()) {
      setErro(textos.deUmNome);
      return;
    }
    setErro("");
    setEtapa("quando");
  }

  const titulo =
    etapa === "nome"
      ? textos.nomeEvento
      : etapa === "quando"
        ? textos.quandoEOnde
        : etapa === "caminho"
          ? textos.comoCriar
          : etapa === "areas"
            ? textos.oQueVaiTer
            : textos.churrasco;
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
            setErro(textos.escolhaParte);
            return;
          }
          setErro("");
          if (areas.churrasco) setEtapa("churrasco");
          else void criar(areas, false);
        } else if (etapa === "churrasco") {
          if (itens.length === 0) {
            setErro(textos.escolhaItemChurrasco);
            return;
          }
          void criar(areas, true);
        }
      }}
    >
      <h2 className="titulo-secao">
        <IconeClay nome="festa" tamanho="sm" />
        {textos.criarEvento}
      </h2>
      <p className="criar-evento-passo">{textos.etapa(passo)}</p>
      {etapa === "nome" ? null : <h3 className="criar-evento-etapa">{titulo}</h3>}
      {erro ? (
        <p className="erro" role="alert">
          {traduzirErro(erro, idioma)}
        </p>
      ) : null}

      <div className="criar-evento-etapa-corpo" key={etapa}>
      {etapa === "nome" ? (
        <div className="campo">
          <label htmlFor="nome-evento">{textos.nomeEvento}</label>
          <input
            id="nome-evento"
            type="text"
            placeholder={textos.nomeEventoPlaceholder}
            value={nomeEvento}
            onChange={(evento) => setNomeEvento(evento.target.value)}
            maxLength={80}
          />
        </div>
      ) : null}

      {etapa === "quando" ? (
        <>
          <CamposQuando idPrefixo="criar" valor={quando} onChange={setQuando} />
          <p className="ajuda">{textos.quandoOpcional}</p>
        </>
      ) : null}

      {etapa === "caminho" ? (
        <div className="criar-evento-caminhos">
          <p className="ajuda">{textos.ajudaCriar}</p>
          <button
            className="botao"
            type="button"
            disabled={enviando}
            onClick={() => void criar(AREAS_RAPIDAS, false)}
          >
            <TextoComIcone icone="adicionar">{enviando ? textos.criando : textos.criarAgora}</TextoComIcone>
          </button>
          <p className="criar-evento-apoio">{textos.criarAgoraApoio}</p>
          <button className="criar-evento-escolha" type="button" onClick={() => setEtapa("areas")}>
            <strong>{textos.escolherOQueVaiTer}</strong>
            <span>{textos.escolherOQueVaiTerAjuda}</span>
          </button>
        </div>
      ) : null}

      {etapa === "areas" ? (
        <div className="criar-evento-opcoes">
          {areasEscolha.map((area) => (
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
          <p className="ajuda">{textos.marqueLista}</p>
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
                <span>{nomeChurrasco(chave, idioma, nomeItemChurrasco(chave))}</span>
              </label>
            ))}
          </div>
          <div className="campo">
            <label htmlFor="churrasco-pessoas">{textos.quantidadePessoas}</label>
            <input
              id="churrasco-pessoas"
              type="number"
              inputMode="numeric"
              min={1}
              max={300}
              placeholder={textos.opcional}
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
                ? textos.criando
                : textos.criarEvento
              : etapa === "churrasco"
                ? enviando
                  ? textos.criando
                  : textos.criarEvento
                : textos.continuar}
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
            {textos.voltar}
          </button>
        ) : (
          <span />
        )}
        <button className="criar-evento-saida" type="button" onClick={onCancelar}>
          {textos.cancelar}
        </button>
      </div>
    </form>
  );
}
