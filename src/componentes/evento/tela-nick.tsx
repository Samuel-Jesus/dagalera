"use client";

import { FormEvent, useState } from "react";
import { AvatarClay } from "@/componentes/avatar-clay";
import { EscolhaIdioma } from "@/componentes/escolha-idioma";
import type { EnviarAcao } from "@/componentes/evento/acoes";
import { IconeClay, TextoComIcone } from "@/componentes/icone-clay";
import { useIdioma } from "@/componentes/provedor-idioma";
import { SeloStatusEvento } from "@/componentes/selo-status-evento";
import { textoQuandoLocal } from "@/lib/quando";
import type { EventoAberto } from "@/lib/tipos";
import { traduzirErro } from "@/lib/traduzir-erro";

export function TelaNick({
  dados,
  eventoId,
  erro,
  nomeCorrigido,
  enviando,
  onNomeCorrigido,
  onSalvarNome,
  onSair,
  enviar,
  setAviso,
}: {
  dados: EventoAberto;
  eventoId: string;
  erro: string;
  nomeCorrigido: string;
  enviando: boolean;
  onNomeCorrigido: (valor: string) => void;
  onSalvarNome: (evento: FormEvent) => void;
  onSair: () => void;
  enviar: EnviarAcao;
  setAviso: (valor: string) => void;
}) {
  const { idioma, textos } = useIdioma();
  const [salvandoWhatsapp, setSalvandoWhatsapp] = useState(false);
  const quando = textoQuandoLocal(dados.evento, idioma);
  return (
    <>
      <header className="topo-app">
        <h1>{dados.evento.nome}</h1>
        <p className="status-evento-linha">
          <SeloStatusEvento status={dados.evento.status} />
        </p>
        {quando ? (
          <p className="quando">
            <IconeClay nome="calendario" tamanho="sm" />
            {quando}
          </p>
        ) : null}
      </header>
      <section className="cartao">
        <h2 className="titulo-secao">
          <AvatarClay id={dados.eu.id} nome={dados.eu.nome} />
          {textos.confirmeNick}
        </h2>
        <p className="ajuda">{textos.nickAjuda}</p>
        {erro ? (
          <p className="erro" role="alert">
            {traduzirErro(erro, idioma)}
          </p>
        ) : null}
        <form onSubmit={onSalvarNome}>
          <div className="campo">
            <label htmlFor="nick-pendente">{textos.nick}</label>
            <input
              id="nick-pendente"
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
            <button className="botao" type="submit" disabled={enviando}>
              <TextoComIcone icone="salvar">{enviando ? textos.confirmando : textos.confirmarNick}</TextoComIcone>
            </button>
            <button className="botao botao-secundario" type="button" onClick={onSair}>
              <TextoComIcone icone="entrar">{textos.outroTelefone}</TextoComIcone>
            </button>
          </div>
        </form>
        {dados.eu.temTelefone ? (
          <div className="acoes-status">
            <p className="ajuda">
              {dados.eu.whatsappRecusado ? textos.whatsappRecusado : textos.whatsappConfirmacao}
            </p>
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
      </section>
      <EscolhaIdioma />
    </>
  );
}
