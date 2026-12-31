"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { AvatarClay } from "@/componentes/avatar-clay";
import { CamposBebidas, camposDasBebidas, corpoDasBebidas, type CamposBebidasValor } from "@/componentes/campos-bebidas";
import { CamposPresenca, corpoDaPresenca, type CamposPresencaValor } from "@/componentes/campos-presenca";
import type { EnviarAcao } from "@/componentes/evento/acoes";
import { BlocoPix } from "@/componentes/evento/bloco-pix";
import { GavetaEvento, useFecharGaveta } from "@/componentes/evento/gaveta-evento";
import { GavetaFormulario } from "@/componentes/evento/gaveta-formulario";
import { CoroaOrganiza } from "@/componentes/coroa-organiza";
import { IconeClay, TextoComIcone, TituloComIcone } from "@/componentes/icone-clay";
import { useIdioma } from "@/componentes/provedor-idioma";
import { formatarDinheiro } from "@/lib/churrasco";
import { copiarTexto } from "@/lib/copiar-texto";
import { chavePixParaCopiar } from "@/lib/pix";
import {
  desligarPush,
  estadoPushAtual,
  ligarPush,
  type EstadoPush,
} from "@/lib/push-cliente";
import type { EventoAberto } from "@/lib/tipos";

export function TelaEu({
  aberto,
  dados,
  eventoId,
  eventoAberto,
  presencaEu,
  editandoNome,
  nomeCorrigido,
  saindoLista,
  onPresencaEu,
  onEditandoNome,
  onNomeCorrigido,
  onSaindoLista,
  onFechar,
  enviar,
  setAviso,
  setErro,
  onSalvarNome,
  onSairDaLista,
  onSair,
}: {
  aberto: boolean;
  dados: EventoAberto;
  eventoId: string;
  eventoAberto: boolean;
  enviando: boolean;
  presencaEu: CamposPresencaValor;
  editandoNome: boolean;
  nomeCorrigido: string;
  saindoLista: boolean;
  onPresencaEu: (valor: CamposPresencaValor) => void;
  onEditandoNome: (valor: boolean) => void;
  onNomeCorrigido: (valor: string) => void;
  onSaindoLista: (valor: boolean) => void;
  onFechar: () => void;
  enviar: EnviarAcao;
  setAviso: (valor: string) => void;
  setErro: (valor: string) => void;
  onSalvarNome: (evento: FormEvent) => Promise<void>;
  onSairDaLista: () => Promise<void>;
  onSair: () => void;
}) {
  const { idioma, textos } = useIdioma();
  const [salvandoDados, setSalvandoDados] = useState(false);
  const [salvandoNome, setSalvandoNome] = useState(false);
  const [salvandoWhatsapp, setSalvandoWhatsapp] = useState(false);
  const [salvandoPush, setSalvandoPush] = useState(false);
  const [estadoPush, setEstadoPush] = useState<EstadoPush | "carregando">("carregando");
  const [bebidasEu, setBebidasEu] = useState<CamposBebidasValor>(() => camposDasBebidas(dados.eu.bebidas));
  const [salvandoBebidas, setSalvandoBebidas] = useState(false);
  const [saindo, setSaindo] = useState(false);

  useEffect(() => {
    setBebidasEu(camposDasBebidas(dados.eu.bebidas));
  }, [dados.eu.bebidas]);

  useEffect(() => {
    if (!aberto || !dados.eu.temTelefone) return;
    let ativo = true;
    void estadoPushAtual()
      .then((estado) => {
        if (ativo) setEstadoPush(estado);
      })
      .catch(() => {
        if (ativo) setEstadoPush("indisponivel");
      });
    return () => {
      ativo = false;
    };
  }, [aberto, dados.eu.temTelefone]);

  return (
    <GavetaEvento
      aberto={aberto}
      tituloId="titulo-voce"
      onFechar={onFechar}
      lado="folha-topo"
      acompanharTeclado
    >
      <div className="folha-topo-alca" aria-hidden="true" />
      <TopoVoce />
      <div className="tela-eu">
      <div className="eu-identidade">
        <AvatarClay id={dados.eu.id} nome={dados.eu.nome} />
        <div className="eu-identidade-texto">
          <p className="eu-nome">
            <span>{dados.eu.nome}</span>
            {dados.organizador ? <CoroaOrganiza rotulo={textos.organiza} /> : null}
          </p>
          <div className="eu-estados">
            {dados.organizador || dados.eu.isento || dados.pagamento.custoPorPessoa != null ? (
              <p className="eu-estado">
                {dados.organizador ? <span className="eu-estado-ok">{textos.organizaCurto}</span> : null}
                {dados.organizador && (dados.eu.isento || dados.pagamento.custoPorPessoa != null) ? (
                  <span className="eu-ponto" aria-hidden="true">
                    ·
                  </span>
                ) : null}
                {dados.eu.isento ? (
                  <span className="eu-estado-ok">{textos.isentoCurto}</span>
                ) : dados.pagamento.custoPorPessoa != null ? (
                  <span className={dados.eu.pago ? "eu-pagamento eu-estado-ok" : "eu-pagamento eu-estado-falta"}>
                    <span>{dados.eu.pago ? textos.pagamentoOkCurto : textos.faltaPagarCurto}</span>
                    <strong>
                      {formatarDinheiro(
                        dados.eu.pago && dados.eu.valorPago != null
                          ? dados.eu.valorPago
                          : dados.pagamento.custoPorPessoa,
                      )}
                    </strong>
                  </span>
                ) : null}
              </p>
            ) : null}
          </div>
        </div>
      </div>
      {dados.pagamento.chavePix && !dados.eu.pago && !dados.eu.isento ? (
        <BlocoPix
          chavePix={dados.pagamento.chavePix}
          onCopiar={async () => {
            const ok = await copiarTexto(chavePixParaCopiar(dados.pagamento.chavePix ?? ""));
            if (ok) setAviso(textos.pixCopiada);
            else setErro(textos.falhaCopiarPix);
          }}
        />
      ) : null}
      {dados.eu.temTelefone ? (
        <div className="eu-whatsapp">
          <p className="eu-whatsapp-texto">
            {dados.eu.whatsappRecusado ? textos.whatsappRecusadoCurto : textos.whatsappRecebeCurto}
          </p>
          <button
            className={dados.eu.whatsappRecusado ? "botao-eu botao-eu-whatsapp-voltar" : "botao-eu botao-eu-whatsapp-recusar"}
            type="button"
            disabled={salvandoWhatsapp}
            onClick={async () => {
              setSalvandoWhatsapp(true);
              try {
                const recusado = !dados.eu.whatsappRecusado;
                const ok = Boolean(
                  await enviar(`/api/eventos/${eventoId}/whatsapp/recusa`, "PATCH", { recusado }),
                );
                if (ok) {
                  setAviso(recusado ? textos.whatsappParou : textos.whatsappVoltou);
                }
              } finally {
                setSalvandoWhatsapp(false);
              }
            }}
          >
            <TextoComIcone icone="whatsapp">
              {dados.eu.whatsappRecusado ? textos.voltarWhatsapp : textos.naoWhatsapp}
            </TextoComIcone>
            <span
              className={dados.eu.whatsappRecusado ? "eu-toggle" : "eu-toggle eu-toggle-ligado"}
              aria-hidden="true"
            />
          </button>
        </div>
      ) : null}
      {dados.eu.temTelefone ? (
        <BlocoPush
          estado={estadoPush}
          salvando={salvandoPush}
          onLigar={async () => {
            setSalvandoPush(true);
            try {
              const proximo = await ligarPush(idioma);
              setEstadoPush(proximo);
              if (proximo === "ligado") setAviso(textos.pushLigou);
              else if (proximo === "recusado") setErro(textos.pushRecusou);
              else if (proximo === "precisa-instalar") setErro(textos.pushPrecisaInstalar);
              else if (proximo === "sem-suporte") setErro(textos.pushSemSuporte);
              else if (proximo === "indisponivel") setErro(textos.pushIndisponivel);
            } catch {
              setErro(textos.falhaConcluir);
            } finally {
              setSalvandoPush(false);
            }
          }}
          onDesligar={async () => {
            setSalvandoPush(true);
            try {
              await desligarPush();
              setEstadoPush("desligado");
              setAviso(textos.pushDesligou);
            } catch {
              setErro(textos.falhaConcluir);
            } finally {
              setSalvandoPush(false);
            }
          }}
        />
      ) : null}
      {dados.eu.temTelefone ? (
        <details className="recolhido">
          <summary>{textos.bebidasDoEvento}</summary>
          <form
            className="mini-form dados-churrasco"
            onSubmit={async (evento) => {
              evento.preventDefault();
              if (!eventoAberto) return;
              setSalvandoBebidas(true);
              try {
                const ok = Boolean(
                  await enviar(`/api/eventos/${eventoId}/bebidas`, "PATCH", corpoDasBebidas(bebidasEu)),
                );
                if (ok) setAviso(textos.bebidasEventoSalvas);
              } finally {
                setSalvandoBebidas(false);
              }
            }}
          >
            <p className="ajuda">{textos.ajudaBebidasEvento}</p>
            <CamposBebidas
              idPrefixo="eu-bebidas"
              valor={bebidasEu}
              crianca={dados.eu.perfil === "crianca"}
              somenteLeitura={!eventoAberto}
              onChange={setBebidasEu}
            />
            {eventoAberto ? (
              <button className="botao botao-secundario" type="submit" disabled={salvandoBebidas}>
                <TextoComIcone icone="salvar">{salvandoBebidas ? textos.salvando : textos.salvarBebidas}</TextoComIcone>
              </button>
            ) : null}
          </form>
        </details>
      ) : null}
      {eventoAberto ? (
        <details className="recolhido">
          <summary>{textos.meusDadosChurrasco}</summary>
          <form
            className="mini-form dados-churrasco"
            onSubmit={async (evento) => {
              evento.preventDefault();
              setSalvandoDados(true);
              try {
                const ok = Boolean(await enviar(`/api/eventos/${eventoId}/perfil`, "PATCH", corpoDaPresenca(presencaEu)));
                if (ok) setAviso(textos.dadosAtualizados);
              } finally {
                setSalvandoDados(false);
              }
            }}
          >
            <CamposPresenca idPrefixo="eu" valor={presencaEu} onChange={onPresencaEu} />
            <button className="botao botao-secundario" type="submit" disabled={salvandoDados}>
              <TextoComIcone icone="salvar">{salvandoDados ? textos.salvando : textos.salvarMeusDados}</TextoComIcone>
            </button>
          </form>
        </details>
      ) : null}
      {eventoAberto ? (
        <GavetaFormulario
          aberto={editandoNome}
          tituloId="titulo-form-nome"
          titulo={textos.corrigirNome}
          icone="editar"
          onFechar={() => {
            onEditandoNome(false);
            onNomeCorrigido(dados.eu.nome);
          }}
        >
          <form
            onSubmit={(evento) => {
              setSalvandoNome(true);
              void onSalvarNome(evento).finally(() => setSalvandoNome(false));
            }}
          >
            <div className="campo">
              <label htmlFor="nome-corrigido">{textos.corrigirNome}</label>
              <input
                id="nome-corrigido"
                type="text"
                autoComplete="nickname"
                autoCapitalize="words"
                value={nomeCorrigido}
                onChange={(evento) => onNomeCorrigido(evento.target.value)}
                required
                maxLength={80}
                autoFocus
              />
            </div>
            <div className="acoes">
              <button className="botao" type="submit" disabled={salvandoNome}>
                <TextoComIcone icone="salvar">{salvandoNome ? textos.salvando : textos.salvarNome}</TextoComIcone>
              </button>
              <button
                className="botao botao-cancelar"
                type="button"
                onClick={() => {
                  onEditandoNome(false);
                  onNomeCorrigido(dados.eu.nome);
                }}
              >
                {textos.cancelar}
              </button>
            </div>
          </form>
        </GavetaFormulario>
      ) : null}
      <div className="acoes eu-acoes">
          {eventoAberto ? (
            <button className="botao-eu botao-eu-nome botao-abre-gaveta" type="button" aria-expanded={editandoNome} onClick={() => onEditandoNome(true)}>
              <TextoComIcone icone="editar">{textos.corrigirMeuNome}</TextoComIcone>
            </button>
          ) : null}
          {saindoLista ? (
            <>
              {dados.organizador && dados.participantes.filter((pessoa) => pessoa.organizador).length <= 1 ? (
                <>
                  <p className="ajuda">{textos.antesDeSair}</p>
                  <button className="botao-eu" type="button" onClick={() => onSaindoLista(false)}>
                    {textos.continuarNaLista}
                  </button>
                </>
              ) : (
                <>
                  <p className="ajuda">{textos.saiDaListaVoce}</p>
                  <button
                    className="botao"
                    type="button"
                    disabled={saindo}
                    onClick={() => {
                      setSaindo(true);
                      void onSairDaLista().finally(() => setSaindo(false));
                    }}
                  >
                    <TextoComIcone icone="sair">{saindo ? textos.saindo : textos.sairDaLista}</TextoComIcone>
                  </button>
                  <button className="botao-eu" type="button" onClick={() => onSaindoLista(false)}>
                    {textos.continuarNaLista}
                  </button>
                </>
              )}
            </>
          ) : (
            <button className="botao-eu botao-eu-sair" type="button" onClick={() => onSaindoLista(true)}>
              <TextoComIcone icone="sair">{textos.naoVouMais}</TextoComIcone>
            </button>
          )}
          <button className="botao-eu botao-eu-telefone" type="button" onClick={onSair}>
            <TextoComIcone icone="entrar">{textos.outroTelefone}</TextoComIcone>
          </button>
          {dados.eu.temTelefone ? (
            <Link className="botao-eu botao-eu-nome" href="/perfil">
              <TextoComIcone icone="eu">{textos.abrirPerfil}</TextoComIcone>
            </Link>
          ) : null}
          <Link className="botao-eu botao-eu-eventos" href="/">
            <TextoComIcone icone="inicio">{textos.meusEventos}</TextoComIcone>
          </Link>
        </div>
      </div>
    </GavetaEvento>
  );
}

function BlocoPush({
  estado,
  salvando,
  onLigar,
  onDesligar,
}: {
  estado: EstadoPush | "carregando";
  salvando: boolean;
  onLigar: () => Promise<void>;
  onDesligar: () => Promise<void>;
}) {
  const { textos } = useIdioma();
  const ligado = estado === "ligado";
  const podeAlternar = estado === "ligado" || estado === "desligado" || estado === "carregando";
  const texto =
    estado === "precisa-instalar"
      ? textos.pushPrecisaInstalar
      : estado === "sem-suporte"
        ? textos.pushSemSuporte
        : estado === "recusado"
          ? textos.pushRecusou
          : estado === "indisponivel"
            ? textos.pushIndisponivel
            : ligado
              ? textos.pushLigadoCurto
              : textos.pushDesligadoCurto;

  return (
    <div className="eu-push">
      <p className="eu-push-texto">{texto}</p>
      {podeAlternar ? (
        <button
          className={ligado ? "botao-eu botao-eu-push-desligar" : "botao-eu botao-eu-push-ligar"}
          type="button"
          disabled={salvando || estado === "carregando"}
          onClick={() => void (ligado ? onDesligar() : onLigar())}
        >
          <TextoComIcone icone="notificacao">
            {salvando ? (ligado ? textos.salvando : textos.ligandoPush) : ligado ? textos.desligarPush : textos.ligarPush}
          </TextoComIcone>
          <span className={ligado ? "eu-toggle eu-toggle-ligado" : "eu-toggle"} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

function TopoVoce() {
  const fechar = useFecharGaveta();
  const { textos } = useIdioma();
  return (
    <div className="aviso-evento-topo">
      <h2 className="titulo-secao" id="titulo-voce">
        <TituloComIcone icone="eu">{textos.minhaParticipacao}</TituloComIcone>
      </h2>
      <button
        className="botao-mini botao-fechar-aviso"
        type="button"
        aria-label={textos.fecharVoce}
        onClick={fechar}
      >
        <IconeClay nome="fechar" tamanho="sm" />
      </button>
    </div>
  );
}
