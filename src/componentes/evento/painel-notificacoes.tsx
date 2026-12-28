"use client";

import { GavetaEvento, useFecharGaveta } from "@/componentes/evento/gaveta-evento";
import { textoQuandoNotificacao } from "@/componentes/evento/telas";
import { IconeClay, TituloComIcone } from "@/componentes/icone-clay";
import { useIdioma } from "@/componentes/provedor-idioma";
import type { DestinoNotificacao, NotificacaoPublica } from "@/lib/tipos";
import { partesNotificacao, traduzirNotificacao } from "@/lib/traduzir-notificacao";

export function PainelNotificacoes({
  aberto,
  notificacoes,
  notificacoesNovas,
  onFechar,
  onAbrir,
}: {
  aberto: boolean;
  notificacoes: NotificacaoPublica[];
  notificacoesNovas: string[];
  onFechar: () => void;
  onAbrir: (destino: DestinoNotificacao) => void;
}) {
  const { idioma, textos } = useIdioma();
  return (
    <GavetaEvento
      aberto={aberto}
      tituloId="titulo-notificacoes-evento"
      className="gaveta-notificacoes"
      ancora=".botao-notificacoes"
      onFechar={onFechar}
    >
      <TopoNotificacoes />
      {notificacoes.length === 0 ? (
        <p className="vazio">{textos.semNotificacoes}</p>
      ) : (
        <ul className="lista lista-notificacoes">
          {notificacoes.map((item) => {
            const partes = partesNotificacao(traduzirNotificacao(item.texto, idioma));
            return (
              <li key={item.id} className={notificacoesNovas.includes(item.id) ? "nova" : undefined}>
                <button className="link-evento" type="button" onClick={() => onAbrir(item.destino)}>
                  <span className="notificacao-texto">
                    {partes.pessoa ? (
                      <>
                        <strong className="notificacao-pessoa">{partes.pessoa}</strong>{" "}
                        <span className="notificacao-mensagem">{partes.mensagem}</span>
                      </>
                    ) : (
                      partes.mensagem
                    )}
                    <span className="notificacao-quando">{textoQuandoNotificacao(item.criadoEm, idioma)}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </GavetaEvento>
  );
}

function TopoNotificacoes() {
  const fechar = useFecharGaveta();
  const { textos } = useIdioma();
  return (
    <div className="aviso-evento-topo">
      <h2 className="titulo-secao" id="titulo-notificacoes-evento">
        <TituloComIcone icone="notificacao">{textos.notificacoes}</TituloComIcone>
      </h2>
      <button
        className="botao-mini botao-fechar-aviso"
        type="button"
        aria-label={textos.fecharNotificacoes}
        onClick={fechar}
      >
        <IconeClay nome="fechar" tamanho="sm" />
      </button>
    </div>
  );
}
