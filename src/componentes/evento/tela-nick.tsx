"use client";

import { FormEvent, useState } from "react";
import { AvatarClay } from "@/componentes/avatar-clay";
import type { EnviarAcao } from "@/componentes/evento/acoes";
import { IconeClay, TextoComIcone } from "@/componentes/icone-clay";
import { SeloStatusEvento } from "@/componentes/selo-status-evento";
import { textoQuandoLocal } from "@/lib/quando";
import type { EventoAberto } from "@/lib/tipos";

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
  const [salvandoWhatsapp, setSalvandoWhatsapp] = useState(false);
  return (
    <>
      <header className="topo-app">
        <h1>{dados.evento.nome}</h1>
        <p className="status-evento-linha">
          <SeloStatusEvento status={dados.evento.status} />
        </p>
        {textoQuandoLocal(dados.evento) ? (
          <p className="quando">
            <IconeClay nome="calendario" tamanho="sm" />
            {textoQuandoLocal(dados.evento)}
          </p>
        ) : null}
      </header>
      <section className="cartao">
        <h2 className="titulo-secao">
          <AvatarClay id={dados.eu.id} nome={dados.eu.nome} />
          Confirme seu nick
        </h2>
        <p className="ajuda">Esse é o nome que aparece na lista. Você pode manter ou corrigir.</p>
        {erro ? (
          <p className="erro" role="alert">
            {erro}
          </p>
        ) : null}
        <form onSubmit={onSalvarNome}>
          <div className="campo">
            <label htmlFor="nick-pendente">Nick</label>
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
              <TextoComIcone icone="salvar">{enviando ? "Confirmando…" : "Confirmar nick"}</TextoComIcone>
            </button>
            <button className="botao botao-secundario" type="button" onClick={onSair}>
              <TextoComIcone icone="entrar">Entrar com outro telefone</TextoComIcone>
            </button>
          </div>
        </form>
        {dados.eu.temTelefone ? (
          <div className="acoes-status">
            <p className="ajuda">
              {dados.eu.whatsappRecusado
                ? "Você recusou as mensagens de WhatsApp deste evento."
                : "Quem organiza pode mandar WhatsApp para cobrar a sua confirmação."}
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
                    setAviso(
                      recusado
                        ? "Você não recebe mais WhatsApp deste evento."
                        : "Você voltou a receber WhatsApp deste evento.",
                    );
                  }
                } finally {
                  setSalvandoWhatsapp(false);
                }
              }}
            >
              <TextoComIcone icone="whatsapp">
                {dados.eu.whatsappRecusado ? "Voltar a receber WhatsApp" : "Não receber WhatsApp"}
              </TextoComIcone>
            </button>
          </div>
        ) : null}
      </section>
    </>
  );
}
