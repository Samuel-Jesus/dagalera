"use client";

import { useState } from "react";
import { AvatarClay } from "@/componentes/avatar-clay";
import type { EnviarAcao } from "@/componentes/evento/acoes";
import { BlocoPagamento } from "@/componentes/evento/bloco-pagamento";
import { CampoTelefone } from "@/componentes/campo-telefone";
import { CamadaAnimada } from "@/componentes/presenca-animada";
import { IconeClay, TextoComIcone, TituloComIcone } from "@/componentes/icone-clay";
import { copiarTexto } from "@/lib/copiar-texto";
import { dinheiroDaMascara } from "@/lib/dinheiro";
import { textoDaPresenca } from "@/lib/presenca";
import type { EventoAberto } from "@/lib/tipos";

export function TelaPessoas({
  dados,
  eventoId,
  eventoAberto,
  podeOrganizar,
  custoTexto,
  chavePixTexto,
  adicionandoPessoa,
  telefonePessoa,
  nomePessoa,
  isentoPessoa,
  organizaPessoa,
  tirandoId,
  opcoesPessoaId,
  onCustoTexto,
  onChavePixTexto,
  onAdicionandoPessoa,
  onTelefonePessoa,
  onNomePessoa,
  onIsentoPessoa,
  onOrganizaPessoa,
  onTirandoId,
  onOpcoesPessoaId,
  enviar,
  setErro,
  setAviso,
}: {
  dados: EventoAberto;
  eventoId: string;
  eventoAberto: boolean;
  podeOrganizar: boolean;
  enviando: boolean;
  custoTexto: string;
  chavePixTexto: string;
  adicionandoPessoa: boolean;
  telefonePessoa: string;
  nomePessoa: string;
  isentoPessoa: boolean;
  organizaPessoa: boolean;
  tirandoId: string | null;
  opcoesPessoaId: string | null;
  onCustoTexto: (valor: string) => void;
  onChavePixTexto: (valor: string) => void;
  onAdicionandoPessoa: (valor: boolean | ((atual: boolean) => boolean)) => void;
  onTelefonePessoa: (valor: string) => void;
  onNomePessoa: (valor: string) => void;
  onIsentoPessoa: (valor: boolean) => void;
  onOrganizaPessoa: (valor: boolean) => void;
  onTirandoId: (valor: string | null) => void;
  onOpcoesPessoaId: (valor: string | null | ((atual: string | null) => string | null)) => void;
  enviar: EnviarAcao;
  setErro: (valor: string) => void;
  setAviso: (valor: string) => void;
}) {
  const [ocupados, setOcupados] = useState<string[]>([]);
  const [adicionandoOcupado, setAdicionandoOcupado] = useState(false);

  function estaOcupado(id: string) {
    return ocupados.includes(id);
  }

  async function comPessoa(id: string, acao: () => Promise<void>) {
    setOcupados((atuais) => (atuais.includes(id) ? atuais : [...atuais, id]));
    try {
      await acao();
    } finally {
      setOcupados((atuais) => atuais.filter((atual) => atual !== id));
    }
  }

  return (
    <section className="cartao bloco" id="presencas">
      <div className="pessoas-cabeca">
        <div className="secao-cabeca">
          <h2 className="titulo-secao">
            <TituloComIcone icone="pessoas">
              {`Pessoas · ${dados.participantes.length}${dados.churrasco.pessoasLista !== dados.participantes.length
                ? ` · ${dados.churrasco.pessoasLista} no churrasco`
                : ""
                }`}
            </TituloComIcone>
          </h2>
          {podeOrganizar ? (
            <button
              className="botao-mini botao-assumir"
              type="button"
              aria-expanded={adicionandoPessoa}
              aria-controls="form-pessoa"
              onClick={() => onAdicionandoPessoa((atual) => !atual)}
            >
              <TextoComIcone icone={adicionandoPessoa ? "fechar" : "adicionar"}>
                {adicionandoPessoa ? "Fechar" : "Adicionar pessoa"}
              </TextoComIcone>
            </button>
          ) : null}
        </div>
        <BlocoPagamento
          dados={dados}
          somenteLeitura={!eventoAberto}
          custoTexto={custoTexto}
          chavePixTexto={chavePixTexto}
          onCustoTexto={onCustoTexto}
          onChavePixTexto={onChavePixTexto}
          onSalvarCusto={async () => {
            const valor = custoTexto.trim() === "" ? null : dinheiroDaMascara(custoTexto);
            if ((valor == null && dados.pagamento.custoPorPessoa == null) || (valor != null && valor <= 0)) {
              setErro("Informe o valor por pessoa, maior que zero.");
              return false;
            }
            const ok = Boolean(await enviar(`/api/eventos/${eventoId}/pagamento`, "PATCH", { custoPorPessoa: valor }));
            if (ok) setAviso(valor == null ? "Valor por pessoa removido." : "Valor salvo.");
            return ok;
          }}
          onSalvarPix={async () => {
            const chave = chavePixTexto.trim();
            const ok = Boolean(
              await enviar(`/api/eventos/${eventoId}/pagamento`, "PATCH", {
                chavePix: chave === "" ? null : chave,
              }),
            );
            if (ok) setAviso(chave === "" ? "Chave Pix removida." : "Chave Pix salva.");
            return ok;
          }}
          onCopiarPix={async () => {
            if (!dados.pagamento.chavePix) return;
            const ok = await copiarTexto(dados.pagamento.chavePix);
            if (ok) setAviso("Chave Pix copiada.");
            else setErro("Não foi possível copiar a chave Pix. Tente de novo.");
          }}
        />
      </div>
      {podeOrganizar && adicionandoPessoa ? (
        <div className="pessoas-lista-topo">
          <form
            id="form-pessoa"
            className="mini-form pessoas-form"
            onSubmit={async (evento) => {
              evento.preventDefault();
              setAdicionandoOcupado(true);
              let ok = false;
              try {
                ok = Boolean(
                  await enviar(`/api/eventos/${eventoId}/participantes`, "POST", {
                    telefone: telefonePessoa,
                    nome: nomePessoa,
                    isento: isentoPessoa,
                    organizador: organizaPessoa && telefonePessoa.trim() !== "",
                  }),
                );
              } finally {
                setAdicionandoOcupado(false);
              }
              if (ok) {
                const tinhaTelefone = telefonePessoa.trim() !== "";
                const vaiOrganizar = organizaPessoa && tinhaTelefone;
                onTelefonePessoa("");
                onNomePessoa("");
                onIsentoPessoa(false);
                onOrganizaPessoa(false);
                onAdicionandoPessoa(false);
                setAviso(
                  vaiOrganizar
                    ? "Pessoa adicionada. Ela confirma o nick e já pode organizar o evento."
                    : tinhaTelefone
                      ? "Pessoa adicionada. Ela confirma o nick quando entrar."
                      : "Pessoa adicionada na lista.",
                );
              }
            }}
          >
            <div className="campo">
              <label htmlFor="nome-pessoa">Nome</label>
              <input
                id="nome-pessoa"
                type="text"
                autoComplete="off"
                autoCapitalize="words"
                value={nomePessoa}
                onChange={(evento) => onNomePessoa(evento.target.value)}
                required
                maxLength={80}
                placeholder="Como aparece na lista"
              />
            </div>
            <CampoTelefone
              id="telefone-pessoa"
              label="Telefone"
              valor={telefonePessoa}
              onChange={(valor) => {
                onTelefonePessoa(valor);
                if (valor.trim() === "") onOrganizaPessoa(false);
              }}
              obrigatorio={false}
              autoComplete="off"
            />
            <label className="opcao" htmlFor="pessoa-isenta">
              <input
                id="pessoa-isenta"
                type="checkbox"
                checked={isentoPessoa}
                onChange={(evento) => onIsentoPessoa(evento.target.checked)}
              />
              Isento
            </label>
            {telefonePessoa.trim() !== "" ? (
              <label className="opcao" htmlFor="pessoa-organiza">
                <input
                  id="pessoa-organiza"
                  type="checkbox"
                  checked={organizaPessoa}
                  onChange={(evento) => onOrganizaPessoa(evento.target.checked)}
                />
                Também organiza o evento
              </label>
            ) : null}
            <p className="ajuda">
              Sem telefone, a pessoa entra na lista e no churrasco. Com telefone, ela pode organizar o evento junto.
              Isento não entra no caixa.
            </p>
            <button className="botao botao-secundario" type="submit" disabled={adicionandoOcupado}>
              <TextoComIcone icone="adicionar">{adicionandoOcupado ? "Adicionando…" : "Adicionar pessoa"}</TextoComIcone>
            </button>
          </form>
        </div>
      ) : null}
      {dados.participantes.length === 0 ? (
        <p className="vazio">Ninguém confirmou ainda.</p>
      ) : (
        <ul className="lista lista-pessoas">
          {dados.participantes.map((pessoa, indice) => {
            const detalhe = textoDaPresenca(pessoa);
            const faltaConfirmar = !pessoa.nomeConfirmado;
            const compras = dados.itens.filter((item) =>
              item.compradores.some((comprador) => comprador.id === pessoa.id),
            ).length;
            const tarefas = dados.tarefas.filter((tarefa) =>
              tarefa.responsaveis.some((responsavel) => responsavel.id === pessoa.id),
            ).length;
            const podeTirar = podeOrganizar && pessoa.id !== dados.eu.id;
            const podeMarcar = podeOrganizar && dados.pagamento.custoPorPessoa != null && !pessoa.isento;
            const totalOrganizadores = dados.participantes.filter((item) => item.organizador).length;
            const podeTornarOrganizador = podeOrganizar && pessoa.temTelefone && !pessoa.organizador;
            const podeTirarOrganizacao = podeOrganizar && pessoa.organizador && totalOrganizadores > 1;
            const vePagamento = dados.organizador;
            const mostraEstado =
              pessoa.organizador ||
              (vePagamento && (pessoa.isento || dados.pagamento.custoPorPessoa != null));
            const selos = (
              <>
                {pessoa.organizador ? <span className="selo-organiza">Organiza</span> : null}
                {vePagamento && pessoa.isento ? (
                  <span className="selo-isento">Isento</span>
                ) : vePagamento && dados.pagamento.custoPorPessoa != null ? (
                  <span className={pessoa.pago ? "selo-pago" : "selo-falta"}>
                    {pessoa.pago ? "Pago" : "Falta pagar"}
                  </span>
                ) : null}
              </>
            );
            return (
              <li
                key={pessoa.id}
                className={`pessoa-item${pessoa.id === dados.eu.id ? " eu" : ""}${opcoesPessoaId === pessoa.id ? " menu-aberto" : ""}`}
              >
                <div className="pessoa-linha">
                  <span className="pessoa-identidade">
                    <AvatarClay id={pessoa.id} nome={pessoa.nome} />
                    <span className="pessoa-nome">
                      <span className="pessoa-nome-linha">
                        <span className="pessoa-nome-texto">{pessoa.nome}</span>
                        {pessoa.id === dados.eu.id ? <span className="selo-voce">você</span> : null}
                      </span>
                      {faltaConfirmar || detalhe ? (
                        <span className="pessoa-apoio">
                          {faltaConfirmar ? <span className="selo-confirmar">falta confirmar</span> : null}
                          {faltaConfirmar && detalhe ? " · " : null}
                          {detalhe}
                        </span>
                      ) : null}
                      {compras > 0 || tarefas > 0 ? (
                        <span className="pessoa-pegou">
                          {compras > 0 ? (
                            <span className="pessoa-pegou-compras">
                              {compras} {compras === 1 ? "compra" : "compras"}
                            </span>
                          ) : null}
                          {tarefas > 0 ? (
                            <span className="pessoa-pegou-tarefas">
                              {tarefas} {tarefas === 1 ? "tarefa" : "tarefas"}
                            </span>
                          ) : null}
                        </span>
                      ) : null}
                    </span>
                  </span>
                  <div className="pessoa-lado">
                    {!podeOrganizar && mostraEstado ? <div className="pessoa-selos">{selos}</div> : null}
                    {podeOrganizar ? (
                      <div className="pessoa-menu">
                        <button
                          className={`botao-mini botao-opcoes${opcoesPessoaId === pessoa.id ? " aberta" : ""}`}
                          type="button"
                          aria-expanded={opcoesPessoaId === pessoa.id}
                          aria-haspopup="menu"
                          aria-label={`Opções de ${pessoa.nome}`}
                          onClick={() => onOpcoesPessoaId((atual) => (atual === pessoa.id ? null : pessoa.id))}
                        >
                          <IconeClay nome="mais" tamanho="sm" />
                        </button>
                        <CamadaAnimada
                          aberto={opcoesPessoaId === pessoa.id}
                          className={`pessoa-dropdown${indice === dados.participantes.length - 1 ? " acima" : ""}`}
                          role="menu"
                        >
                            <button
                              type="button"
                              role="menuitem"
                              disabled={estaOcupado(pessoa.id)}
                              onClick={() => {
                                onOpcoesPessoaId(null);
                                void comPessoa(pessoa.id, async () => {
                                  await enviar(`/api/eventos/${eventoId}/participantes/${pessoa.id}`, "PATCH", {
                                    isento: !pessoa.isento,
                                  });
                                });
                              }}
                            >
                              <TextoComIcone icone={pessoa.isento ? "reabrir" : "feito"}>
                                {pessoa.isento ? "Tirar isento" : "Marcar isento"}
                              </TextoComIcone>
                            </button>
                            {podeTornarOrganizador ? (
                              <button
                                type="button"
                                role="menuitem"
                                disabled={estaOcupado(pessoa.id)}
                                onClick={() => {
                                  onOpcoesPessoaId(null);
                                  void comPessoa(pessoa.id, async () => {
                                    const ok = Boolean(
                                      await enviar(`/api/eventos/${eventoId}/participantes/${pessoa.id}`, "PATCH", {
                                        organizador: true,
                                      }),
                                    );
                                    if (ok) setAviso(`${pessoa.nome} agora organiza o evento.`);
                                  });
                                }}
                              >
                                <TextoComIcone icone="ajustes">Tornar organizador</TextoComIcone>
                              </button>
                            ) : null}
                            {podeTirarOrganizacao ? (
                              <button
                                type="button"
                                role="menuitem"
                                disabled={estaOcupado(pessoa.id)}
                                onClick={() => {
                                  onOpcoesPessoaId(null);
                                  void comPessoa(pessoa.id, async () => {
                                    const ok = Boolean(
                                      await enviar(`/api/eventos/${eventoId}/participantes/${pessoa.id}`, "PATCH", {
                                        organizador: false,
                                      }),
                                    );
                                    if (ok) setAviso(`${pessoa.nome} não organiza mais o evento.`);
                                  });
                                }}
                              >
                                <TextoComIcone icone="sair">Tirar da organização</TextoComIcone>
                              </button>
                            ) : null}
                            {podeTirar ? (
                              <button
                                className="perigo"
                                type="button"
                                role="menuitem"
                                disabled={estaOcupado(pessoa.id)}
                                onClick={() => {
                                  onOpcoesPessoaId(null);
                                  onTirandoId(pessoa.id);
                                }}
                              >
                                <TextoComIcone icone="remover">Tirar da lista</TextoComIcone>
                              </button>
                            ) : null}
                        </CamadaAnimada>
                      </div>
                    ) : null}
                  </div>
                  {podeOrganizar && (mostraEstado || podeMarcar) ? (
                    <div className="pessoa-acoes">
                      {mostraEstado ? <div className="pessoa-selos">{selos}</div> : null}
                      {podeMarcar ? (
                        <button
                          className={pessoa.pago ? "botao-mini botao-pagar botao-mini-apoio" : "botao-mini botao-pagar botao-mini-feito"}
                          type="button"
                          disabled={estaOcupado(pessoa.id)}
                          aria-label={
                            pessoa.pago ? `Desfazer pagamento de ${pessoa.nome}` : `Marcar ${pessoa.nome} como pago`
                          }
                          onClick={() =>
                            void comPessoa(pessoa.id, async () => {
                              await enviar(`/api/eventos/${eventoId}/participantes/${pessoa.id}`, "PATCH", {
                                pago: !pessoa.pago,
                              });
                            })
                          }
                        >
                          <TextoComIcone icone={pessoa.pago ? "reabrir" : "feito"}>
                            {pessoa.pago ? "Desfazer" : "Marcar pago"}
                          </TextoComIcone>
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </div>
                {tirandoId === pessoa.id ? (
                  <div className="acoes">
                    <p className="ajuda">
                      {pessoa.nome} sai da lista. O que essa pessoa tinha assumido fica livre de novo.
                    </p>
                    <button
                      className="botao"
                      type="button"
                      disabled={estaOcupado(pessoa.id)}
                      onClick={() =>
                        void comPessoa(pessoa.id, async () => {
                          const ok = Boolean(await enviar(`/api/eventos/${eventoId}/participantes/${pessoa.id}`, "DELETE"));
                          if (ok) setAviso(`${pessoa.nome} saiu da lista.`);
                        })
                      }
                    >
                      <TextoComIcone icone="remover">{estaOcupado(pessoa.id) ? "Tirando…" : "Tirar da lista"}</TextoComIcone>
                    </button>
                    <button className="botao botao-secundario" type="button" onClick={() => onTirandoId(null)}>
                      Manter na lista
                    </button>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
