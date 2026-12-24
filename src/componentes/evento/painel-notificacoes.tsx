"use client";

import { GavetaEvento } from "@/componentes/evento/gaveta-evento";
import { textoQuandoNotificacao } from "@/componentes/evento/telas";
import { IconeClay, TituloComIcone } from "@/componentes/icone-clay";
import type { DestinoNotificacao, NotificacaoPublica } from "@/lib/tipos";

export function PainelNotificacoes({
  notificacoes,
  notificacoesNovas,
  onFechar,
  onAbrir,
}: {
  notificacoes: NotificacaoPublica[];
  notificacoesNovas: string[];
  onFechar: () => void;
  onAbrir: (destino: DestinoNotificacao) => void;
}) {
  return (
    <GavetaEvento tituloId="titulo-notificacoes-evento" onFechar={onFechar}>
      <div className="aviso-evento-topo">
        <h2 className="titulo-secao" id="titulo-notificacoes-evento">
          <TituloComIcone icone="notificacao">Notificações</TituloComIcone>
        </h2>
        <button
          className="botao-mini botao-fechar-aviso"
          type="button"
          aria-label="Fechar notificações"
          onClick={onFechar}
        >
          <IconeClay nome="fechar" tamanho="sm" />
        </button>
      </div>
      {notificacoes.length === 0 ? (
        <p className="vazio">Nenhuma notificação ainda.</p>
      ) : (
        <ul className="lista lista-notificacoes">
          {notificacoes.map((item) => (
            <li key={item.id} className={notificacoesNovas.includes(item.id) ? "nova" : undefined}>
              <button className="link-evento" type="button" onClick={() => onAbrir(item.destino)}>
                <span>
                  {item.texto}
                  <span className="notificacao-quando">{textoQuandoNotificacao(item.criadoEm)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </GavetaEvento>
  );
}
