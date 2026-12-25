"use client";

import { useState } from "react";
import { IconeClay, TextoComIcone } from "@/componentes/icone-clay";
import { useIdioma } from "@/componentes/provedor-idioma";
import { formatarDinheiro } from "@/lib/churrasco";
import { mascaraDinheiro } from "@/lib/dinheiro";
import type { EventoAberto } from "@/lib/tipos";

export function BlocoPagamento({
  dados,
  somenteLeitura,
  custoTexto,
  chavePixTexto,
  onCustoTexto,
  onChavePixTexto,
  onSalvarCusto,
  onSalvarPix,
  onCopiarPix,
}: {
  dados: EventoAberto;
  somenteLeitura: boolean;
  custoTexto: string;
  chavePixTexto: string;
  onCustoTexto: (valor: string) => void;
  onChavePixTexto: (valor: string) => void;
  onSalvarCusto: () => Promise<boolean>;
  onSalvarPix: () => Promise<boolean>;
  onCopiarPix: () => Promise<void>;
}) {
  const { textos } = useIdioma();
  const custo = dados.pagamento.custoPorPessoa;
  const chavePix = dados.pagamento.chavePix;
  const [editando, setEditando] = useState(false);
  const [editandoPix, setEditandoPix] = useState(false);
  const [salvandoCusto, setSalvandoCusto] = useState(false);
  const [salvandoPix, setSalvandoPix] = useState(false);
  const podeEditar = dados.organizador && !somenteLeitura;
  const mostraCaixa = dados.organizador;
  const mostrarFormulario = podeEditar && (custo == null || editando);
  const pagantes = dados.participantes.filter((pessoa) => !pessoa.isento);
  const pagos = pagantes.filter((pessoa) => pessoa.pago).length;
  const pessoas = pagantes.length;
  const total = custo == null ? 0 : custo * pessoas;
  const recebido = custo == null ? 0 : custo * pagos;
  const falta = total - recebido;

  function valorAtual() {
    return custo == null ? "" : mascaraDinheiro(custo);
  }

  return (
    <div className="pagamento-resumo">
      {custo == null && !podeEditar ? (
        <p className="pagamento-valor">{textos.valorNaoDefinido}</p>
      ) : null}
      {custo != null && !editando ? (
        mostraCaixa ? (
          <div className="caixa-evento">
            <div className="caixa-topo">
              <p className="caixa-linha">
                <strong>{formatarDinheiro(custo)}</strong> {textos.porPessoa}
              </p>
              {podeEditar ? (
                <button
                  className="botao-mini"
                  type="button"
                  onClick={() => {
                    onCustoTexto(valorAtual());
                    setEditando(true);
                  }}
                >
                  <TextoComIcone icone="editar">{textos.alterarValor}</TextoComIcone>
                </button>
              ) : null}
            </div>
            <div className="caixa-grade">
              <div className="caixa-bloco caixa-total-bloco">
                <p className="caixa-rotulo">{textos.caixa}</p>
                <p className="caixa-total">{formatarDinheiro(total)}</p>
                <p className="caixa-progresso">{textos.pagouDe(pagos, pessoas)}</p>
              </div>
              <div className="caixa-bloco caixa-entrou">
                <p className="caixa-rotulo">{textos.arrecadado}</p>
                <p className="caixa-valor">{formatarDinheiro(recebido)}</p>
              </div>
              <div className={falta > 0 ? "caixa-bloco caixa-falta" : "caixa-bloco caixa-entrou"}>
                <p className="caixa-rotulo">{textos.falta}</p>
                <p className="caixa-valor">{formatarDinheiro(falta)}</p>
              </div>
            </div>
          </div>
        ) : (
          <p className="caixa-linha">
            <strong>{formatarDinheiro(custo)}</strong> {textos.porPessoa}
          </p>
        )
      ) : null}
      {!editandoPix && (chavePix || podeEditar) ? (
        <div className="pix-chave">
          <div className="pix-identidade">
            <IconeClay nome="pix" tamanho="sm" />
            <div>
              <p className="pagamento-valor">{textos.pixParaPagar}</p>
              <p className="pix-valor">{chavePix ?? textos.semChave}</p>
            </div>
          </div>
          <div className="pix-acoes">
            {chavePix ? (
              <button className="botao-mini botao-pix-copiar" type="button" onClick={() => void onCopiarPix()}>
                <TextoComIcone icone="copiar">{textos.copiarChave}</TextoComIcone>
              </button>
            ) : null}
            {podeEditar ? (
              <button
                className="botao-mini"
                type="button"
                onClick={() => {
                  onChavePixTexto(chavePix ?? "");
                  setEditandoPix(true);
                }}
              >
                <TextoComIcone icone={chavePix ? "editar" : "pix"}>
                  {chavePix ? textos.alterarPix : textos.cadastrarPix}
                </TextoComIcone>
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
      {mostrarFormulario ? (
        <form
          className="mini-form pessoas-form"
          onSubmit={async (evento) => {
            evento.preventDefault();
            setSalvandoCusto(true);
            try {
              const ok = await onSalvarCusto();
              if (ok) setEditando(false);
            } finally {
              setSalvandoCusto(false);
            }
          }}
        >
          <div className="campo">
            <label htmlFor="custo-pessoa">{textos.valorPorPessoa}</label>
            <input
              id="custo-pessoa"
              type="text"
              inputMode="decimal"
              placeholder="0,00"
              value={custoTexto}
              onChange={(evento) => onCustoTexto(mascaraDinheiro(evento.target.value))}
            />
          </div>
          <div className="acoes">
            <button className="botao botao-secundario" type="submit" disabled={salvandoCusto}>
              <TextoComIcone icone="salvar">{salvandoCusto ? textos.salvando : textos.salvarValor}</TextoComIcone>
            </button>
            {custo != null ? (
              <button
                className="botao botao-secundario"
                type="button"
                onClick={() => {
                  onCustoTexto(valorAtual());
                  setEditando(false);
                }}
              >
                {textos.cancelar}
              </button>
            ) : null}
          </div>
        </form>
      ) : null}
      {podeEditar && editandoPix ? (
        <form
          className="mini-form pessoas-form"
          onSubmit={async (evento) => {
            evento.preventDefault();
            setSalvandoPix(true);
            try {
              const ok = await onSalvarPix();
              if (ok) setEditandoPix(false);
            } finally {
              setSalvandoPix(false);
            }
          }}
        >
          <div className="campo">
            <label htmlFor="chave-pix">{textos.chavePix}</label>
            <input
              id="chave-pix"
              type="text"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              autoComplete="off"
              value={chavePixTexto}
              onChange={(evento) => onChavePixTexto(evento.target.value)}
              maxLength={140}
              placeholder={textos.pixPlaceholder}
            />
          </div>
          <div className="acoes">
            <button className="botao botao-secundario" type="submit" disabled={salvandoPix}>
              <TextoComIcone icone="salvar">{salvandoPix ? textos.salvando : textos.salvarChave}</TextoComIcone>
            </button>
            <button
              className="botao botao-secundario"
              type="button"
              onClick={() => {
                onChavePixTexto(chavePix ?? "");
                setEditandoPix(false);
              }}
            >
              {textos.cancelar}
            </button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
