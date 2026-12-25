"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { AvatarClay } from "@/componentes/avatar-clay";
import { CamposPresenca, corpoDaPresenca, type CamposPresencaValor } from "@/componentes/campos-presenca";
import type { EnviarAcao } from "@/componentes/evento/acoes";
import { IconeClay, TextoComIcone, TituloComIcone } from "@/componentes/icone-clay";
import { useIdioma } from "@/componentes/provedor-idioma";
import { formatarDinheiro } from "@/lib/churrasco";
import { copiarTexto } from "@/lib/copiar-texto";
import type { EventoAberto } from "@/lib/tipos";

export function TelaEu({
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
  enviar,
  setAviso,
  setErro,
  onSalvarNome,
  onSairDaLista,
  onSair,
}: {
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
  enviar: EnviarAcao;
  setAviso: (valor: string) => void;
  setErro: (valor: string) => void;
  onSalvarNome: (evento: FormEvent) => Promise<void>;
  onSairDaLista: () => Promise<void>;
  onSair: () => void;
}) {
  const { textos } = useIdioma();
  const [salvandoDados, setSalvandoDados] = useState(false);
  const [salvandoNome, setSalvandoNome] = useState(false);
  const [salvandoWhatsapp, setSalvandoWhatsapp] = useState(false);
  const [saindo, setSaindo] = useState(false);

  return (
    <section className="cartao bloco">
      <h2 className="titulo-secao">
        <TituloComIcone icone="eu">{textos.minhaParticipacao}</TituloComIcone>
      </h2>
      <p className="quem-sou">
        <AvatarClay id={dados.eu.id} nome={dados.eu.nome} />
        {dados.eu.nome}
      </p>
      {dados.organizador ? <p className="ok">{textos.organizaEste}</p> : null}
      {dados.eu.isento ? (
        <p className="ok">{textos.isentoEste}</p>
      ) : dados.pagamento.custoPorPessoa != null ? (
        <p className={dados.eu.pago ? "ok" : "vazio"}>
          {dados.eu.pago
            ? textos.pagamentoOk(formatarDinheiro(dados.pagamento.custoPorPessoa))
            : textos.faltaPagarValor(formatarDinheiro(dados.pagamento.custoPorPessoa))}
        </p>
      ) : null}
      {dados.pagamento.chavePix && !dados.eu.pago && !dados.eu.isento ? (
        <div className="pix-chave">
          <div className="pix-identidade">
            <IconeClay nome="pix" tamanho="sm" />
            <div>
              <p className="pagamento-valor">{textos.pixParaPagar}</p>
              <p className="pix-valor">{dados.pagamento.chavePix}</p>
            </div>
          </div>
          <button
            className="botao-mini"
            type="button"
            onClick={async () => {
              const ok = await copiarTexto(dados.pagamento.chavePix ?? "");
              if (ok) setAviso(textos.pixCopiada);
              else setErro(textos.falhaCopiarPix);
            }}
          >
            <TextoComIcone icone="copiar">{textos.copiarChave}</TextoComIcone>
          </button>
        </div>
      ) : null}
      {dados.eu.temTelefone ? (
        <div className="acoes-status">
          <p className="ajuda">{dados.eu.whatsappRecusado ? textos.whatsappRecusado : textos.whatsappRecebe}</p>
          <button
            className="botao botao-secundario"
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
          </button>
        </div>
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
      {editandoNome && eventoAberto ? (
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
            />
          </div>
          <div className="acoes">
            <button className="botao" type="submit" disabled={salvandoNome}>
              <TextoComIcone icone="salvar">{salvandoNome ? textos.salvando : textos.salvarNome}</TextoComIcone>
            </button>
            <button
              className="botao botao-secundario"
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
      ) : (
        <div className="acoes">
          {eventoAberto ? (
            <button className="botao botao-secundario" type="button" onClick={() => onEditandoNome(true)}>
              <TextoComIcone icone="editar">{textos.corrigirMeuNome}</TextoComIcone>
            </button>
          ) : null}
          {saindoLista ? (
            <>
              {dados.organizador && dados.participantes.filter((pessoa) => pessoa.organizador).length <= 1 ? (
                <>
                  <p className="ajuda">{textos.antesDeSair}</p>
                  <button className="botao botao-secundario" type="button" onClick={() => onSaindoLista(false)}>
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
                  <button className="botao botao-secundario" type="button" onClick={() => onSaindoLista(false)}>
                    {textos.continuarNaLista}
                  </button>
                </>
              )}
            </>
          ) : (
            <button className="botao botao-secundario" type="button" onClick={() => onSaindoLista(true)}>
              <TextoComIcone icone="sair">{textos.naoVouMais}</TextoComIcone>
            </button>
          )}
          <button className="botao botao-secundario" type="button" onClick={onSair}>
            <TextoComIcone icone="entrar">{textos.outroTelefone}</TextoComIcone>
          </button>
          <Link className="botao botao-secundario" href="/">
            <TextoComIcone icone="inicio">{textos.meusEventos}</TextoComIcone>
          </Link>
        </div>
      )}
    </section>
  );
}
