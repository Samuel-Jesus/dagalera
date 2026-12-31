"use client";

import { useState } from "react";
import { AvatarClay } from "@/componentes/avatar-clay";
import { CamposBebidas, camposDasBebidas, corpoDasBebidas, type CamposBebidasValor } from "@/componentes/campos-bebidas";
import type { EnviarAcao } from "@/componentes/evento/acoes";
import { BlocoPagamento } from "@/componentes/evento/bloco-pagamento";
import { GavetaFormulario } from "@/componentes/evento/gaveta-formulario";
import { CampoTelefone } from "@/componentes/campo-telefone";
import { CamadaAnimada } from "@/componentes/presenca-animada";
import { CoroaOrganiza } from "@/componentes/coroa-organiza";
import { IconeClay, TextoComIcone, TituloComIcone } from "@/componentes/icone-clay";
import { useIdioma } from "@/componentes/provedor-idioma";
import { formatarDinheiro } from "@/lib/churrasco";
import { copiarTexto } from "@/lib/copiar-texto";
import { dinheiroDaMascara, mascaraDinheiro } from "@/lib/dinheiro";
import { chavePixParaCopiar } from "@/lib/pix";
import { textoPresenca } from "@/lib/textos";
import type { EventoAberto, PresencaPublica } from "@/lib/tipos";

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
  const { idioma, textos } = useIdioma();
  const [ocupados, setOcupados] = useState<string[]>([]);
  const [adicionandoOcupado, setAdicionandoOcupado] = useState(false);
  const [valorPagoId, setValorPagoId] = useState<string | null>(null);
  const [valorPagoTexto, setValorPagoTexto] = useState("");
  const [bebidasPessoaId, setBebidasPessoaId] = useState<string | null>(null);
  const [bebidasPessoa, setBebidasPessoa] = useState<CamposBebidasValor>(() => camposDasBebidas(null));
  const pessoaValorPago = dados.participantes.find((pessoa) => pessoa.id === valorPagoId) ?? null;
  const pessoaBebidas = dados.participantes.find((pessoa) => pessoa.id === bebidasPessoaId) ?? null;

  function abrirValorPago(pessoa: PresencaPublica) {
    const atual = pessoa.valorPago ?? dados.pagamento.custoPorPessoa;
    setValorPagoId(pessoa.id);
    setValorPagoTexto(atual == null ? "" : mascaraDinheiro(atual));
  }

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
              {textos.pessoasTitulo(
                dados.participantes.length,
                dados.churrasco.pessoasLista !== dados.participantes.length ? dados.churrasco.pessoasLista : null,
              )}
            </TituloComIcone>
          </h2>
          {podeOrganizar ? (
            <button
              className="botao-mini botao-assumir botao-abre-gaveta"
              type="button"
              aria-expanded={adicionandoPessoa}
              aria-controls="form-pessoa"
              onClick={() => onAdicionandoPessoa(true)}
            >
              <TextoComIcone icone="adicionar">{textos.adicionarPessoa}</TextoComIcone>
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
              setErro(textos.valorMaiorQueZero);
              return false;
            }
            const ok = Boolean(await enviar(`/api/eventos/${eventoId}/pagamento`, "PATCH", { custoPorPessoa: valor }));
            if (ok) setAviso(valor == null ? textos.valorRemovido : textos.valorSalvo);
            return ok;
          }}
          onSalvarPix={async () => {
            const chave = chavePixTexto.trim();
            const ok = Boolean(
              await enviar(`/api/eventos/${eventoId}/pagamento`, "PATCH", {
                chavePix: chave === "" ? null : chave,
              }),
            );
            if (ok) setAviso(chave === "" ? textos.pixRemovida : textos.pixSalva);
            return ok;
          }}
          onCopiarPix={async () => {
            if (!dados.pagamento.chavePix) return;
            const ok = await copiarTexto(chavePixParaCopiar(dados.pagamento.chavePix));
            if (ok) setAviso(textos.pixCopiada);
            else setErro(textos.falhaCopiarPix);
          }}
        />
      </div>
      {podeOrganizar ? (
        <GavetaFormulario
          aberto={adicionandoPessoa}
          tituloId="titulo-form-pessoa"
          titulo={textos.adicionarPessoa}
          icone="pessoas"
          onFechar={() => onAdicionandoPessoa(false)}
        >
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
                    ? textos.pessoaOrganiza
                    : tinhaTelefone
                      ? textos.pessoaConfirmaNick
                      : textos.pessoaNaLista,
                );
              }
            }}
          >
            <div className="campo">
              <label htmlFor="nome-pessoa">{textos.nome}</label>
              <input
                id="nome-pessoa"
                type="text"
                autoComplete="off"
                autoCapitalize="words"
                value={nomePessoa}
                onChange={(evento) => onNomePessoa(evento.target.value)}
                required
                maxLength={80}
                placeholder={textos.comoApareceLista}
                autoFocus
              />
            </div>
            <CampoTelefone
              id="telefone-pessoa"
              label={textos.telefone}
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
              {textos.isento}
            </label>
            {telefonePessoa.trim() !== "" ? (
              <label className="opcao" htmlFor="pessoa-organiza">
                <input
                  id="pessoa-organiza"
                  type="checkbox"
                  checked={organizaPessoa}
                  onChange={(evento) => onOrganizaPessoa(evento.target.checked)}
                />
                {textos.tambemOrganiza}
              </label>
            ) : null}
            <p className="ajuda">{textos.ajudaAdicionarPessoa}</p>
            <button className="botao botao-secundario" type="submit" disabled={adicionandoOcupado}>
              <TextoComIcone icone="adicionar">{adicionandoOcupado ? textos.adicionando : textos.adicionarPessoa}</TextoComIcone>
            </button>
          </form>
        </GavetaFormulario>
      ) : null}
      {dados.participantes.length === 0 ? (
        <p className="vazio">{textos.ninguemConfirmou}</p>
      ) : (
        <ul className="lista lista-pessoas">
          {dados.participantes.map((pessoa, indice) => {
            const detalhe = textoPresenca(pessoa, idioma);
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
            const mostraEstado = vePagamento && (pessoa.isento || dados.pagamento.custoPorPessoa != null);
            const estadoPagamento =
              vePagamento && pessoa.isento
                ? " isento"
                : vePagamento && dados.pagamento.custoPorPessoa != null
                  ? pessoa.pago
                    ? " pago"
                    : " falta-pagar"
                  : "";
            const estadoLinha = `${pessoa.organizador ? " organiza" : ""}${estadoPagamento}`;
            const selos = (
              <>
                {vePagamento && pessoa.isento ? (
                  <span className="selo-isento">{textos.isento}</span>
                ) : vePagamento && dados.pagamento.custoPorPessoa != null ? (
                  pessoa.pago && podeMarcar ? (
                    <button
                      className="selo-pago botao-abre-gaveta"
                      type="button"
                      disabled={estaOcupado(pessoa.id)}
                      aria-expanded={valorPagoId === pessoa.id}
                      aria-label={textos.alterarValorPagoDe(pessoa.nome)}
                      onClick={() => abrirValorPago(pessoa)}
                    >
                      <IconeClay nome="feito" tamanho="sm" />
                      {`${textos.pago} · ${formatarDinheiro(pessoa.valorPago ?? dados.pagamento.custoPorPessoa ?? 0)}`}
                    </button>
                  ) : (
                    <span className={pessoa.pago ? "selo-pago" : "selo-falta"}>
                      {pessoa.pago ? <IconeClay nome="feito" tamanho="sm" /> : null}
                      {pessoa.pago
                        ? `${textos.pago} · ${formatarDinheiro(pessoa.valorPago ?? dados.pagamento.custoPorPessoa ?? 0)}`
                        : textos.faltaPagar}
                    </span>
                  )
                ) : null}
              </>
            );
            return (
              <li
                key={pessoa.id}
                className={`pessoa-item${pessoa.id === dados.eu.id ? " eu" : ""}${estadoLinha}${opcoesPessoaId === pessoa.id ? " menu-aberto" : ""}`}
              >
                <div className="pessoa-linha">
                  <span className="pessoa-identidade">
                    <AvatarClay id={pessoa.id} nome={pessoa.nome} tamanho="sm" />
                    <span className="pessoa-nome">
                      <span className="pessoa-nome-linha">
                        <span className="pessoa-nome-texto">{pessoa.nome}</span>
                        {pessoa.organizador ? <CoroaOrganiza rotulo={textos.organiza} /> : null}
                        {pessoa.id === dados.eu.id ? <span className="selo-voce">{textos.voce}</span> : null}
                      </span>
                      {faltaConfirmar || detalhe ? (
                        <span className="pessoa-apoio">
                          {faltaConfirmar ? <span className="selo-confirmar">{textos.faltaConfirmar}</span> : null}
                          {faltaConfirmar && detalhe ? " · " : null}
                          {detalhe}
                        </span>
                      ) : null}
                      {compras > 0 || tarefas > 0 ? (
                        <span className="pessoa-pegou">
                          {compras > 0 ? (
                            <span className="pessoa-pegou-compras">
                              {compras} {compras === 1 ? textos.compra : textos.comprasPlural}
                            </span>
                          ) : null}
                          {tarefas > 0 ? (
                            <span className="pessoa-pegou-tarefas">
                              {tarefas} {tarefas === 1 ? textos.tarefa : textos.tarefasPlural}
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
                          aria-label={textos.opcoesDe(pessoa.nome)}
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
                                {pessoa.isento ? textos.tirarIsento : textos.marcarIsento}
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
                                    if (ok) setAviso(textos.agoraOrganiza(pessoa.nome));
                                  });
                                }}
                              >
                                <TextoComIcone icone="ajustes">{textos.tornarOrganizador}</TextoComIcone>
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
                                    if (ok) setAviso(textos.naoOrganizaMais(pessoa.nome));
                                  });
                                }}
                              >
                                <TextoComIcone icone="sair">{textos.tirarOrganizacao}</TextoComIcone>
                              </button>
                            ) : null}
                            {!pessoa.temTelefone ? (
                              <button
                                type="button"
                                role="menuitem"
                                disabled={estaOcupado(pessoa.id)}
                                onClick={() => {
                                  onOpcoesPessoaId(null);
                                  setBebidasPessoaId(pessoa.id);
                                  setBebidasPessoa(camposDasBebidas(pessoa.bebidas));
                                }}
                              >
                                <TextoComIcone icone="churrasco">{textos.marcarBebidas}</TextoComIcone>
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
                                <TextoComIcone icone="remover">{textos.tirarDaLista}</TextoComIcone>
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
                            pessoa.pago ? textos.desfazerPagamento(pessoa.nome) : textos.marcarComoPago(pessoa.nome)
                          }
                          onClick={() =>
                            void comPessoa(pessoa.id, async () => {
                              const ok = Boolean(
                                await enviar(`/api/eventos/${eventoId}/participantes/${pessoa.id}`, "PATCH", {
                                  pago: !pessoa.pago,
                                }),
                              );
                              if (ok && valorPagoId === pessoa.id) setValorPagoId(null);
                            })
                          }
                        >
                          <TextoComIcone icone={pessoa.pago ? "reabrir" : "feito"}>
                            {pessoa.pago ? textos.desfazer : textos.marcarPago}
                          </TextoComIcone>
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </div>
                {tirandoId === pessoa.id ? (
                  <div className="acoes">
                    <p className="ajuda">
                      {textos.saiDaLista(pessoa.nome)}
                    </p>
                    <button
                      className="botao"
                      type="button"
                      disabled={estaOcupado(pessoa.id)}
                      onClick={() =>
                        void comPessoa(pessoa.id, async () => {
                          const ok = Boolean(await enviar(`/api/eventos/${eventoId}/participantes/${pessoa.id}`, "DELETE"));
                          if (ok) setAviso(textos.saiuDaLista(pessoa.nome));
                        })
                      }
                    >
                      <TextoComIcone icone="remover">{estaOcupado(pessoa.id) ? textos.tirando : textos.tirarDaLista}</TextoComIcone>
                    </button>
                    <button className="botao botao-secundario" type="button" onClick={() => onTirandoId(null)}>
                      {textos.manterNaLista}
                    </button>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
      {pessoaBebidas ? (
        <GavetaFormulario
          aberto
          tituloId="titulo-form-bebidas-pessoa"
          titulo={textos.bebidasDe(pessoaBebidas.nome)}
          icone="churrasco"
          onFechar={() => setBebidasPessoaId(null)}
        >
          <form
            className="mini-form"
            onSubmit={async (evento) => {
              evento.preventDefault();
              await comPessoa(pessoaBebidas.id, async () => {
                const ok = Boolean(
                  await enviar(`/api/eventos/${eventoId}/participantes/${pessoaBebidas.id}`, "PATCH", {
                    bebidas: corpoDasBebidas(bebidasPessoa),
                  }),
                );
                if (ok) {
                  setBebidasPessoaId(null);
                  setAviso(textos.bebidasEventoSalvas);
                }
              });
            }}
          >
            <CamposBebidas
              idPrefixo={`bebidas-${pessoaBebidas.id}`}
              valor={bebidasPessoa}
              crianca={pessoaBebidas.perfil === "crianca"}
              onChange={setBebidasPessoa}
            />
            <div className="acoes">
              <button className="botao" type="submit" disabled={estaOcupado(pessoaBebidas.id)}>
                <TextoComIcone icone="salvar">
                  {estaOcupado(pessoaBebidas.id) ? textos.salvando : textos.salvarBebidas}
                </TextoComIcone>
              </button>
              <button className="botao botao-cancelar" type="button" onClick={() => setBebidasPessoaId(null)}>
                {textos.cancelar}
              </button>
            </div>
          </form>
        </GavetaFormulario>
      ) : null}
      {pessoaValorPago ? (
        <GavetaFormulario
          aberto
          tituloId="titulo-form-valor-pago"
          titulo={textos.valorPagoDe(pessoaValorPago.nome)}
          icone="pagamento"
          onFechar={() => setValorPagoId(null)}
        >
          <form
            className="mini-form pessoa-pagamento-form"
            onSubmit={async (evento) => {
              evento.preventDefault();
              const valor = dinheiroDaMascara(valorPagoTexto);
              if (valor <= 0) {
                setErro(textos.valorPagoMaiorQueZero);
                return;
              }
              await comPessoa(pessoaValorPago.id, async () => {
                const ok = Boolean(
                  await enviar(`/api/eventos/${eventoId}/participantes/${pessoaValorPago.id}`, "PATCH", {
                    pago: true,
                    valorPago: valor,
                  }),
                );
                if (ok) {
                  setValorPagoId(null);
                  setAviso(textos.valorPagoSalvo);
                }
              });
            }}
          >
            <div className="campo">
              <label htmlFor={`valor-pago-${pessoaValorPago.id}`}>{textos.valorPagoDe(pessoaValorPago.nome)}</label>
              <input
                id={`valor-pago-${pessoaValorPago.id}`}
                type="text"
                inputMode="decimal"
                placeholder="0,00"
                value={valorPagoTexto}
                onChange={(evento) => setValorPagoTexto(mascaraDinheiro(evento.target.value))}
                autoFocus
              />
              <p className="ajuda">{textos.ajudaValorPago}</p>
            </div>
            <div className="acoes">
              <button
                className="botao botao-salvar-pago"
                type="submit"
                disabled={estaOcupado(pessoaValorPago.id)}
              >
                <TextoComIcone icone="salvar">
                  {estaOcupado(pessoaValorPago.id) ? textos.salvando : textos.salvarValor}
                </TextoComIcone>
              </button>
              <button
                className="botao botao-cancelar"
                type="button"
                onClick={() => setValorPagoId(null)}
              >
                {textos.cancelar}
              </button>
            </div>
          </form>
        </GavetaFormulario>
      ) : null}
    </section>
  );
}
