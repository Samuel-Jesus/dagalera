"use client";

import { FormEvent } from "react";
import Link from "next/link";
import { AvatarClay } from "@/componentes/avatar-clay";
import { CamposPresenca, corpoDaPresenca, type CamposPresencaValor } from "@/componentes/campos-presenca";
import type { EnviarAcao } from "@/componentes/evento/acoes";
import { TextoComIcone, TituloComIcone } from "@/componentes/icone-clay";
import { formatarDinheiro } from "@/lib/churrasco";
import { copiarTexto } from "@/lib/copiar-texto";
import type { EventoAberto } from "@/lib/tipos";

export function TelaEu({
  dados,
  eventoId,
  eventoAberto,
  enviando,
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
  onSalvarNome: (evento: FormEvent) => void;
  onSairDaLista: () => void;
  onSair: () => void;
}) {
  return (
    <section className="cartao bloco">
      <h2 className="titulo-secao">
        <TituloComIcone icone="eu">Minha participação</TituloComIcone>
      </h2>
      <p className="quem-sou">
        <AvatarClay id={dados.eu.id} nome={dados.eu.nome} />
        {dados.eu.nome}
      </p>
      {dados.organizador ? <p className="ok">Você organiza este evento.</p> : null}
      {dados.eu.isento ? (
        <p className="ok">Você está isento neste evento.</p>
      ) : dados.pagamento.custoPorPessoa != null ? (
        <p className={dados.eu.pago ? "ok" : "vazio"}>
          {dados.eu.pago
            ? `Seu pagamento de ${formatarDinheiro(dados.pagamento.custoPorPessoa)} está ok.`
            : `Falta pagar ${formatarDinheiro(dados.pagamento.custoPorPessoa)}.`}
        </p>
      ) : null}
      {dados.pagamento.chavePix && !dados.eu.pago && !dados.eu.isento ? (
        <div className="pix-chave">
          <div>
            <p className="pagamento-valor">Pix para pagar</p>
            <p className="pix-valor">{dados.pagamento.chavePix}</p>
          </div>
          <button
            className="botao-mini"
            type="button"
            onClick={async () => {
              const ok = await copiarTexto(dados.pagamento.chavePix ?? "");
              if (ok) setAviso("Chave Pix copiada.");
              else setErro("Não foi possível copiar a chave Pix. Tente de novo.");
            }}
          >
            <TextoComIcone icone="copiar">Copiar chave</TextoComIcone>
          </button>
        </div>
      ) : null}
      {eventoAberto ? (
        <details className="recolhido">
          <summary>Meus dados no churrasco</summary>
          <form
            className="mini-form dados-churrasco"
            onSubmit={async (evento) => {
              evento.preventDefault();
              const ok = Boolean(await enviar(`/api/eventos/${eventoId}/perfil`, "PATCH", corpoDaPresenca(presencaEu)));
              if (ok) setAviso("Seus dados do churrasco foram atualizados.");
            }}
          >
            <CamposPresenca idPrefixo="eu" valor={presencaEu} onChange={onPresencaEu} />
            <button className="botao botao-secundario" type="submit" disabled={enviando}>
              <TextoComIcone icone="salvar">Salvar meus dados</TextoComIcone>
            </button>
          </form>
        </details>
      ) : null}
      {editandoNome && eventoAberto ? (
        <form onSubmit={onSalvarNome}>
          <div className="campo">
            <label htmlFor="nome-corrigido">Corrigir nome</label>
            <input
              id="nome-corrigido"
              type="text"
              value={nomeCorrigido}
              onChange={(evento) => onNomeCorrigido(evento.target.value)}
              required
              maxLength={80}
            />
          </div>
          <div className="acoes">
            <button className="botao" type="submit" disabled={enviando}>
              <TextoComIcone icone="salvar">{enviando ? "Salvando…" : "Salvar nome"}</TextoComIcone>
            </button>
            <button
              className="botao botao-secundario"
              type="button"
              onClick={() => {
                onEditandoNome(false);
                onNomeCorrigido(dados.eu.nome);
              }}
            >
              Cancelar
            </button>
          </div>
        </form>
      ) : (
        <div className="acoes">
          {eventoAberto ? (
            <button className="botao botao-secundario" type="button" onClick={() => onEditandoNome(true)}>
              <TextoComIcone icone="editar">Corrigir meu nome</TextoComIcone>
            </button>
          ) : null}
          {saindoLista ? (
            <>
              {dados.organizador && dados.participantes.filter((pessoa) => pessoa.organizador).length <= 1 ? (
                <>
                  <p className="ajuda">Antes de sair, coloque outra pessoa para organizar o evento.</p>
                  <button className="botao botao-secundario" type="button" onClick={() => onSaindoLista(false)}>
                    Continuar na lista
                  </button>
                </>
              ) : (
                <>
                  <p className="ajuda">Você sai da lista. O que você tinha assumido fica livre de novo.</p>
                  <button className="botao" type="button" disabled={enviando} onClick={onSairDaLista}>
                    <TextoComIcone icone="sair">{enviando ? "Saindo…" : "Sair da lista"}</TextoComIcone>
                  </button>
                  <button className="botao botao-secundario" type="button" onClick={() => onSaindoLista(false)}>
                    Continuar na lista
                  </button>
                </>
              )}
            </>
          ) : (
            <button className="botao botao-secundario" type="button" onClick={() => onSaindoLista(true)}>
              <TextoComIcone icone="sair">Não vou mais</TextoComIcone>
            </button>
          )}
          <button className="botao botao-secundario" type="button" onClick={onSair}>
            <TextoComIcone icone="entrar">Entrar com outro telefone</TextoComIcone>
          </button>
          <Link className="botao botao-secundario" href="/">
            <TextoComIcone icone="inicio">Meus eventos</TextoComIcone>
          </Link>
        </div>
      )}
    </section>
  );
}
