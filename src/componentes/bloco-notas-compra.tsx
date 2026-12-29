"use client";

import { FormEvent, useState } from "react";
import { AvatarClay } from "@/componentes/avatar-clay";
import { CampoFotoNota } from "@/componentes/campo-foto-nota";
import { GavetaFormulario } from "@/componentes/evento/gaveta-formulario";
import { TextoComIcone, TituloComIcone } from "@/componentes/icone-clay";
import { useIdioma } from "@/componentes/provedor-idioma";
import type { NotaCompraPublica, PessoaPublica } from "@/lib/tipos";

export function BlocoNotasCompra({
  eventoId,
  notas,
  eu,
  organizador,
  somenteLeitura = false,
  onGuardar,
  onRemover,
}: {
  eventoId: string;
  notas: NotaCompraPublica[];
  eu: PessoaPublica;
  organizador: boolean;
  somenteLeitura?: boolean;
  enviando: boolean;
  onGuardar: (nome: string, foto: Blob) => Promise<boolean>;
  onRemover: (notaId: string) => Promise<void>;
}) {
  const { textos } = useIdioma();
  const [nome, setNome] = useState("");
  const [foto, setFoto] = useState<Blob | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [guardandoOcupado, setGuardandoOcupado] = useState(false);
  const [ocupados, setOcupados] = useState<string[]>([]);
  const [abertaId, setAbertaId] = useState<string | null>(null);
  const [removendoId, setRemovendoId] = useState<string | null>(null);

  function estaOcupado(id: string) {
    return ocupados.includes(id);
  }
  const notaAberta = notas.find((nota) => nota.id === abertaId) ?? null;

  async function guardar(evento: FormEvent) {
    evento.preventDefault();
    if (!foto) return;
    setGuardandoOcupado(true);
    let ok = false;
    try {
      ok = await onGuardar(nome, foto);
    } finally {
      setGuardandoOcupado(false);
    }
    if (ok) {
      setNome("");
      setFoto(null);
      setGuardando(false);
    }
  }

  return (
    <section className="cartao bloco" id="notas-compras">
      <div className="secao-cabeca">
        <h2 className="titulo-secao">
          <TituloComIcone icone="nota">{textos.notasCompras}</TituloComIcone>
        </h2>
        {somenteLeitura ? null : (
          <button
            className="botao-mini botao-assumir botao-abre-gaveta"
            type="button"
            aria-expanded={guardando}
            aria-controls="form-nota"
            onClick={() => setGuardando(true)}
          >
            <TextoComIcone icone="camera">{textos.guardarNota}</TextoComIcone>
          </button>
        )}
      </div>
      {somenteLeitura ? (
        <p className="ajuda ajuda-notas">{textos.notasConsulta}</p>
      ) : null}
      {somenteLeitura ? null : (
        <GavetaFormulario
          aberto={guardando}
          tituloId="titulo-form-nota"
          titulo={textos.guardarNota}
          icone="nota"
          onFechar={() => setGuardando(false)}
        >
          <form id="form-nota" className="mini-form" onSubmit={guardar}>
            <div className="campo">
              <label htmlFor="nome-nota">{textos.deOndeNota}</label>
              <input
                id="nome-nota"
                type="text"
                value={nome}
                onChange={(evento) => setNome(evento.target.value)}
                maxLength={80}
                placeholder={textos.notaPlaceholder}
                autoFocus
              />
            </div>
            <CampoFotoNota id="foto-nota" valor={foto} onChange={setFoto} />
            <button className="botao botao-secundario" type="submit" disabled={guardandoOcupado || !foto}>
              <TextoComIcone icone="camera">{guardandoOcupado ? textos.guardando : textos.guardarNota}</TextoComIcone>
            </button>
          </form>
        </GavetaFormulario>
      )}

      {notas.length === 0 ? (
        <div className="vazio-notas">
          <p>{textos.nenhumaNota}</p>
          {somenteLeitura ? null : (
            <p className="ajuda">{textos.ajudaNota}</p>
          )}
        </div>
      ) : (
        <>
          <p className="lista-resumo">
            <span className="lista-resumo-item">
              <strong>{notas.length}</strong> {notas.length === 1 ? textos.nota : textos.notas}
            </span>
          </p>
          <div className="grade-notas">
            {notas.map((nota) => {
              const titulo = nota.nome ?? textos.notaDaCompra;
              const podeRemover = !somenteLeitura && (organizador || nota.criadaPor?.id === eu.id);
              return (
                <article key={nota.id} className="item nota-compra">
                  <button
                    className="nota-abrir"
                    type="button"
                    onClick={() => {
                      setAbertaId(nota.id);
                      setRemovendoId(null);
                    }}
                  >
                    <img
                      src={`/api/eventos/${eventoId}/notas/${nota.id}/foto?v=${encodeURIComponent(nota.criadoEm)}`}
                      alt={textos.fotoDa(titulo)}
                    />
                    <span>{titulo}</span>
                  </button>
                  {nota.criadaPor ? (
                    <p className="ajuda quem-sou nota-quem">
                      <AvatarClay id={nota.criadaPor.id} nome={nota.criadaPor.nome} tamanho="sm" />
                      {textos.guardouDe(nota.criadaPor.nome)}
                      {nota.criadaPor.id === eu.id ? ` · ${textos.voce}` : ""}
                    </p>
                  ) : null}
                  {podeRemover ? (
                    removendoId === nota.id ? (
                      <div className="acoes">
                        <p className="ajuda">{textos.notaSai}</p>
                        <button
                          className="botao"
                          type="button"
                          disabled={estaOcupado(nota.id)}
                          onClick={async () => {
                            setOcupados((atuais) => (atuais.includes(nota.id) ? atuais : [...atuais, nota.id]));
                            try {
                              await onRemover(nota.id);
                              setRemovendoId(null);
                              if (abertaId === nota.id) setAbertaId(null);
                            } finally {
                              setOcupados((atuais) => atuais.filter((atual) => atual !== nota.id));
                            }
                          }}
                        >
                          <TextoComIcone icone="remover">{estaOcupado(nota.id) ? textos.tirando : textos.tirarNota}</TextoComIcone>
                        </button>
                        <button
                          className="botao botao-secundario"
                          type="button"
                          onClick={() => setRemovendoId(null)}
                        >
                          {textos.manterNota}
                        </button>
                      </div>
                    ) : (
                      <button
                        className="botao-mini botao-mini-quiet perigo"
                        type="button"
                        disabled={estaOcupado(nota.id)}
                        aria-label={`${textos.tirarNota} ${titulo}`}
                        onClick={() => setRemovendoId(nota.id)}
                      >
                        <TextoComIcone icone="remover">{textos.tirarNota}</TextoComIcone>
                      </button>
                    )
                  ) : null}
                </article>
              );
            })}
          </div>
        </>
      )}

      {notaAberta ? (
        <div className="nota-ampliada">
          <img
            src={`/api/eventos/${eventoId}/notas/${notaAberta.id}/foto?v=${encodeURIComponent(notaAberta.criadoEm)}`}
            alt={textos.fotoAmpliada(notaAberta.nome ?? textos.notaDaCompra)}
          />
          <button className="botao botao-secundario" type="button" onClick={() => setAbertaId(null)}>
            <TextoComIcone icone="fechar">{textos.fecharFoto}</TextoComIcone>
          </button>
        </div>
      ) : null}
    </section>
  );
}
