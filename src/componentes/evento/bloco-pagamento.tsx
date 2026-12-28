"use client";

import { useState } from "react";
import { BlocoPix } from "@/componentes/evento/bloco-pix";
import { GavetaFormulario } from "@/componentes/evento/gaveta-formulario";
import { IconeClay, TextoComIcone } from "@/componentes/icone-clay";
import { useIdioma } from "@/componentes/provedor-idioma";
import { contasDoCaixa } from "@/lib/caixa";
import { formatarDinheiro } from "@/lib/churrasco";
import { mascaraDinheiro } from "@/lib/dinheiro";
import { formatarChavePix, mascaraChavePix, tipoDaChavePix } from "@/lib/pix";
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
  const podeEditar = dados.organizador && !somenteLeitura;
  const [editando, setEditando] = useState(false);
  const [editandoPix, setEditandoPix] = useState(false);
  const [salvandoCusto, setSalvandoCusto] = useState(false);
  const [salvandoPix, setSalvandoPix] = useState(false);
  const mostraCaixa = dados.organizador;
  const tipoPixForm = tipoDaChavePix(chavePixTexto);
  const contas = contasDoCaixa(custo, dados.participantes, dados.itens);
  const { pessoas, pagos, arrecadado, falta, gastou, noCaixa, comprasFeitasSemPreco } = contas;

  function valorAtual() {
    return custo == null ? "" : mascaraDinheiro(custo);
  }

  return (
    <div className="pagamento-resumo">
      {custo == null && !editando ? (
        podeEditar ? (
          <button
            className="botao-mini botao-mini-feito botao-abre-gaveta"
            type="button"
            aria-expanded={editando}
            onClick={() => {
              onCustoTexto("");
              setEditando(true);
            }}
          >
            <TextoComIcone icone="pagamento">{textos.definirValor}</TextoComIcone>
          </button>
        ) : (
          <p className="pagamento-valor">{textos.valorNaoDefinido}</p>
        )
      ) : null}
      {custo != null ? (
        mostraCaixa ? (
          <div className="caixa-evento">
            <div className="caixa-topo">
              <p className="caixa-linha">
                <strong>{formatarDinheiro(custo)}</strong> {textos.porPessoa}
                {podeEditar ? (
                  <button
                    className="caixa-editar-valor botao-abre-gaveta"
                    type="button"
                    aria-expanded={editando}
                    aria-label={textos.alterarValor}
                    onClick={() => {
                      onCustoTexto(valorAtual());
                      setEditando(true);
                    }}
                  >
                    <IconeClay nome="editar" tamanho="sm" />
                  </button>
                ) : null}
              </p>
            </div>
            <div className={noCaixa < 0 ? "caixa-unico caixa-unico-alerta" : "caixa-unico"}>
              <div className="caixa-unico-topo">
                <p className="caixa-rotulo">{textos.noCaixa}</p>
                <p className="caixa-chip caixa-chip-entrada" aria-label={`${textos.arrecadado}: ${formatarDinheiro(arrecadado)}`}>
                  <IconeClay nome="entradaCaixa" tamanho="sm" />
                  <span className="sr-only">{textos.arrecadado}</span>
                  <span>{formatarDinheiro(arrecadado)}</span>
                </p>
              </div>
              <div className="caixa-unico-saldo">
                <p className="caixa-total">{formatarDinheiro(noCaixa)}</p>
                <p className="caixa-chip caixa-chip-gasto">
                  <IconeClay nome="saidaCaixa" tamanho="sm" />
                  <span>{textos.jaGastou}</span>
                  <span>{formatarDinheiro(gastou)}</span>
                </p>
              </div>
              <div className="caixa-unico-pago">
                <p className="caixa-progresso">{textos.pagouDe(pagos, pessoas)}</p>
                <p className="caixa-chip caixa-chip-falta">
                  <IconeClay nome="faltaCaixa" tamanho="sm" />
                  <span>{textos.falta}</span>
                  <span>{formatarDinheiro(falta)}</span>
                </p>
              </div>
            </div>
            {comprasFeitasSemPreco > 0 ? (
              <p className="caixa-aviso">{textos.comprasFeitasSemPreco(comprasFeitasSemPreco)}</p>
            ) : null}
          </div>
        ) : (
          <p className="caixa-linha">
            <strong>{formatarDinheiro(custo)}</strong> {textos.porPessoa}
          </p>
        )
      ) : null}
      <BlocoPix
        chavePix={chavePix}
        podeEditar={podeEditar}
        editando={editandoPix}
        onCopiar={() => void onCopiarPix()}
        onEditar={() => {
          onChavePixTexto(chavePix ? formatarChavePix(chavePix) : "");
          setEditandoPix(true);
        }}
      />
      {podeEditar ? (
        <GavetaFormulario
          aberto={editando}
          tituloId="titulo-form-valor"
          titulo={custo == null ? textos.definirValor : textos.alterarValor}
          icone="pagamento"
          onFechar={() => {
            onCustoTexto(valorAtual());
            setEditando(false);
          }}
        >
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
                autoFocus
              />
            </div>
            <div className="acoes">
              <button className="botao botao-secundario" type="submit" disabled={salvandoCusto}>
                <TextoComIcone icone="salvar">{salvandoCusto ? textos.salvando : textos.salvarValor}</TextoComIcone>
              </button>
              <button
                className="botao botao-cancelar"
                type="button"
                onClick={() => {
                  onCustoTexto(valorAtual());
                  setEditando(false);
                }}
              >
                {textos.cancelar}
              </button>
            </div>
          </form>
        </GavetaFormulario>
      ) : null}
      {podeEditar ? (
        <GavetaFormulario
          aberto={editandoPix}
          tituloId="titulo-form-pix"
          titulo={chavePix ? textos.alterarPix : textos.cadastrarPix}
          icone="pix"
          onFechar={() => {
            onChavePixTexto(chavePix ? formatarChavePix(chavePix) : "");
            setEditandoPix(false);
          }}
        >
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
                inputMode={
                  tipoPixForm === "email"
                    ? "email"
                    : tipoPixForm === "telefone"
                      ? "tel"
                      : tipoPixForm === "cpf" || tipoPixForm === "cnpj"
                        ? "numeric"
                        : "text"
                }
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                autoComplete="off"
                value={chavePixTexto}
                onChange={(evento) => onChavePixTexto(mascaraChavePix(evento.target.value))}
                maxLength={140}
                placeholder={textos.pixPlaceholder}
                autoFocus
              />
              {tipoPixForm ? (
                <p className="ajuda">
                  {tipoPixForm === "cpf"
                    ? textos.tipoPixCpf
                    : tipoPixForm === "cnpj"
                      ? textos.tipoPixCnpj
                      : tipoPixForm === "email"
                        ? textos.tipoPixEmail
                        : tipoPixForm === "telefone"
                          ? textos.tipoPixTelefone
                          : textos.tipoPixAleatoria}
                </p>
              ) : null}
            </div>
            <div className="acoes">
              <button className="botao botao-secundario" type="submit" disabled={salvandoPix}>
                <TextoComIcone icone="salvar">{salvandoPix ? textos.salvando : textos.salvarChave}</TextoComIcone>
              </button>
              <button
                className="botao botao-cancelar"
                type="button"
                onClick={() => {
                  onChavePixTexto(chavePix ? formatarChavePix(chavePix) : "");
                  setEditandoPix(false);
                }}
              >
                {textos.cancelar}
              </button>
            </div>
          </form>
        </GavetaFormulario>
      ) : null}
    </div>
  );
}
