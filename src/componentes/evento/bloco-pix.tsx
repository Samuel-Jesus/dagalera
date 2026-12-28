"use client";

import { IconeClay, TextoComIcone } from "@/componentes/icone-clay";
import { useIdioma } from "@/componentes/provedor-idioma";
import { formatarChavePix, tipoDaChavePix, type TipoChavePix } from "@/lib/pix";
import type { Textos } from "@/lib/textos";

function nomeDoTipoPix(tipo: TipoChavePix, textos: Textos): string {
  if (tipo === "cpf") return textos.tipoPixCpf;
  if (tipo === "cnpj") return textos.tipoPixCnpj;
  if (tipo === "email") return textos.tipoPixEmail;
  if (tipo === "telefone") return textos.tipoPixTelefone;
  return textos.tipoPixAleatoria;
}

export function BlocoPix({
  chavePix,
  podeEditar = false,
  editando = false,
  onCopiar,
  onEditar,
}: {
  chavePix: string | null;
  podeEditar?: boolean;
  editando?: boolean;
  onCopiar?: () => void;
  onEditar?: () => void;
}) {
  const { textos } = useIdioma();
  if (!chavePix && !podeEditar) return null;
  const tipo = chavePix ? tipoDaChavePix(chavePix) : null;

  return (
    <div className="pix-chave" id="bloco-pix">
      <div className="pix-topo">
        <div className="pix-identidade">
          <IconeClay nome="pix" tamanho="sm" />
          <p className="pix-rotulo">{textos.pixParaPagar}</p>
        </div>
        {podeEditar && chavePix && onEditar ? (
          <button
            className="caixa-editar-valor botao-abre-gaveta"
            type="button"
            aria-expanded={editando}
            aria-label={textos.alterarPix}
            onClick={onEditar}
          >
            <IconeClay nome="editar" tamanho="sm" />
          </button>
        ) : null}
      </div>
      {chavePix ? (
        <button className="pix-linha" type="button" onClick={() => onCopiar?.()}>
          <span className="pix-chave-texto">
            {tipo ? <span className="pix-tipo">{nomeDoTipoPix(tipo, textos)}</span> : null}
            <span className="pix-valor">{formatarChavePix(chavePix)}</span>
          </span>
          <span className="pix-copiar">
            <IconeClay nome="copiar" tamanho="sm" />
            {textos.copiarChave}
          </span>
        </button>
      ) : (
        <p className="pix-vazio">{textos.semChave}</p>
      )}
      {podeEditar && !chavePix && onEditar ? (
        <button
          className="botao-mini botao-abre-gaveta pix-cadastrar"
          type="button"
          aria-expanded={editando}
          onClick={onEditar}
        >
          <TextoComIcone icone="pix">{textos.cadastrarPix}</TextoComIcone>
        </button>
      ) : null}
    </div>
  );
}
