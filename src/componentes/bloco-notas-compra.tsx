"use client";

import { FormEvent, useState } from "react";
import { AvatarClay } from "@/componentes/avatar-clay";
import { CampoFotoNota } from "@/componentes/campo-foto-nota";
import { TextoComIcone, TituloComIcone } from "@/componentes/icone-clay";
import type { NotaCompraPublica, PessoaPublica } from "@/lib/tipos";

export function BlocoNotasCompra({
  eventoId,
  notas,
  eu,
  organizador,
  somenteLeitura = false,
  enviando,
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
  const [nome, setNome] = useState("");
  const [foto, setFoto] = useState<Blob | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [abertaId, setAbertaId] = useState<string | null>(null);
  const [removendoId, setRemovendoId] = useState<string | null>(null);
  const notaAberta = notas.find((nota) => nota.id === abertaId) ?? null;

  async function guardar(evento: FormEvent) {
    evento.preventDefault();
    if (!foto) return;
    const ok = await onGuardar(nome, foto);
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
          <TituloComIcone icone="nota">Notas das compras</TituloComIcone>
        </h2>
        {somenteLeitura ? null : (
          <button
            className="botao-mini botao-assumir"
            type="button"
            aria-expanded={guardando}
            aria-controls="form-nota"
            onClick={() => setGuardando((atual) => !atual)}
          >
            <TextoComIcone icone={guardando ? "fechar" : "camera"}>
              {guardando ? "Fechar" : "Guardar nota"}
            </TextoComIcone>
          </button>
        )}
      </div>
      <p className="ajuda">
        {somenteLeitura
          ? "As notas deste evento ficam só para consulta."
          : "Guarde aqui a foto da nota do que foi comprado. Quem confirmou presença pode ver."}
      </p>
      {somenteLeitura || !guardando ? null : (
        <form id="form-nota" className="mini-form" onSubmit={guardar}>
          <div className="campo">
            <label htmlFor="nome-nota">De onde é a nota (opcional)</label>
            <input
              id="nome-nota"
              type="text"
              value={nome}
              onChange={(evento) => setNome(evento.target.value)}
              maxLength={80}
              placeholder="Mercado, açougue ou padaria"
            />
          </div>
          <CampoFotoNota id="foto-nota" valor={foto} onChange={setFoto} />
          <button className="botao botao-secundario" type="submit" disabled={enviando || !foto}>
            <TextoComIcone icone="camera">Guardar nota</TextoComIcone>
          </button>
        </form>
      )}

      {notas.length === 0 ? (
        <p className="vazio">Nenhuma nota guardada ainda.</p>
      ) : (
        <div className="grade-notas">
          {notas.map((nota) => {
            const titulo = nota.nome ?? "Nota da compra";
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
                    alt={`Foto da ${titulo}`}
                  />
                  <span>{titulo}</span>
                </button>
                {nota.criadaPor ? (
                  <p className="ajuda quem-sou">
                    <AvatarClay id={nota.criadaPor.id} nome={nota.criadaPor.nome} tamanho="sm" />
                    Guardou: {nota.criadaPor.nome}
                    {nota.criadaPor.id === eu.id ? " · você" : ""}
                  </p>
                ) : null}
                {podeRemover ? (
                  removendoId === nota.id ? (
                    <div className="acoes">
                      <p className="ajuda">Essa nota sai do evento.</p>
                      <button
                        className="botao"
                        type="button"
                        disabled={enviando}
                        onClick={async () => {
                          await onRemover(nota.id);
                          setRemovendoId(null);
                          if (abertaId === nota.id) setAbertaId(null);
                        }}
                      >
                        <TextoComIcone icone="remover">{enviando ? "Tirando…" : "Tirar nota"}</TextoComIcone>
                      </button>
                      <button
                        className="botao botao-secundario"
                        type="button"
                        onClick={() => setRemovendoId(null)}
                      >
                        Manter nota
                      </button>
                    </div>
                  ) : (
                    <button
                      className="botao-mini perigo"
                      type="button"
                      disabled={enviando}
                      onClick={() => setRemovendoId(nota.id)}
                    >
                      <TextoComIcone icone="remover">Tirar nota</TextoComIcone>
                    </button>
                  )
                ) : null}
              </article>
            );
          })}
        </div>
      )}

      {notaAberta ? (
        <div className="nota-ampliada">
          <img
            src={`/api/eventos/${eventoId}/notas/${notaAberta.id}/foto?v=${encodeURIComponent(notaAberta.criadoEm)}`}
            alt={`Foto ampliada da ${notaAberta.nome ?? "nota da compra"}`}
          />
          <button className="botao botao-secundario" type="button" onClick={() => setAbertaId(null)}>
            <TextoComIcone icone="fechar">Fechar foto</TextoComIcone>
          </button>
        </div>
      ) : null}
    </section>
  );
}
