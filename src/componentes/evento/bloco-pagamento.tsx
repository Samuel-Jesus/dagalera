"use client";

import { useState } from "react";
import { IconeClay, TextoComIcone } from "@/componentes/icone-clay";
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
        <p className="pagamento-valor">O organizador ainda não definiu o valor por pessoa.</p>
      ) : null}
      {custo != null && !editando ? (
        mostraCaixa ? (
          <div className="caixa-evento">
            <div className="caixa-topo">
              <p className="caixa-linha">
                <strong>{formatarDinheiro(custo)}</strong> por pessoa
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
                  <TextoComIcone icone="editar">Alterar valor</TextoComIcone>
                </button>
              ) : null}
            </div>
            <div className="caixa-grade">
              <div className="caixa-bloco caixa-total-bloco">
                <p className="caixa-rotulo">Caixa</p>
                <p className="caixa-total">{formatarDinheiro(total)}</p>
                <p className="caixa-progresso">
                  {pagos} de {pessoas} {pessoas === 1 ? "pagou" : "pagaram"}
                </p>
              </div>
              <div className="caixa-bloco caixa-entrou">
                <p className="caixa-rotulo">Arrecadado</p>
                <p className="caixa-valor">{formatarDinheiro(recebido)}</p>
              </div>
              <div className={falta > 0 ? "caixa-bloco caixa-falta" : "caixa-bloco caixa-entrou"}>
                <p className="caixa-rotulo">Falta</p>
                <p className="caixa-valor">{formatarDinheiro(falta)}</p>
              </div>
            </div>
          </div>
        ) : (
          <p className="caixa-linha">
            <strong>{formatarDinheiro(custo)}</strong> por pessoa
          </p>
        )
      ) : null}
      {!editandoPix && (chavePix || podeEditar) ? (
        <div className="pix-chave">
          <div className="pix-identidade">
            <IconeClay nome="pix" tamanho="sm" />
            <div>
              <p className="pagamento-valor">Pix para pagar</p>
              <p className="pix-valor">{chavePix ?? "Nenhuma chave cadastrada."}</p>
            </div>
          </div>
          <div className="pix-acoes">
            {chavePix ? (
              <button className="botao-mini botao-pix-copiar" type="button" onClick={() => void onCopiarPix()}>
                <TextoComIcone icone="copiar">Copiar chave</TextoComIcone>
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
                  {chavePix ? "Alterar Pix" : "Cadastrar Pix"}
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
            <label htmlFor="custo-pessoa">Valor por pessoa</label>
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
              <TextoComIcone icone="salvar">{salvandoCusto ? "Salvando…" : "Salvar valor"}</TextoComIcone>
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
                Cancelar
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
            <label htmlFor="chave-pix">Chave Pix</label>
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
              placeholder="CPF, e-mail, telefone ou chave aleatória"
            />
          </div>
          <div className="acoes">
            <button className="botao botao-secundario" type="submit" disabled={salvandoPix}>
              <TextoComIcone icone="salvar">{salvandoPix ? "Salvando…" : "Salvar chave"}</TextoComIcone>
            </button>
            <button
              className="botao botao-secundario"
              type="button"
              onClick={() => {
                onChavePixTexto(chavePix ?? "");
                setEditandoPix(false);
              }}
            >
              Cancelar
            </button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
