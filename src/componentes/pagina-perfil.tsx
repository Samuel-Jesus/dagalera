"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { CamposBebidas, camposDasBebidas, corpoDasBebidas, type CamposBebidasValor } from "@/componentes/campos-bebidas";
import { IconeClay, TextoComIcone } from "@/componentes/icone-clay";
import { useIdioma } from "@/componentes/provedor-idioma";
import type { DadosBebidas } from "@/lib/bebidas";
import { traduzirErro } from "@/lib/traduzir-erro";

export type PerfilPagina = {
  autenticado: true;
  nome: string;
  bebidas: DadosBebidas;
};

export function PaginaPerfil({ inicial }: { inicial: PerfilPagina }) {
  const { idioma, textos } = useIdioma();
  const [bebidas, setBebidas] = useState<CamposBebidasValor>(() => camposDasBebidas(inicial.bebidas));
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function salvar(evento: FormEvent) {
    evento.preventDefault();
    setErro("");
    setAviso("");
    setSalvando(true);
    try {
      const resposta = await fetch("/api/perfil", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(corpoDasBebidas(bebidas)),
      });
      const dados = (await resposta.json()) as PerfilPagina & { erro?: string };
      if (!resposta.ok || !dados.autenticado) {
        setErro(dados.erro ?? textos.falhaConcluir);
        return;
      }
      setBebidas(camposDasBebidas(dados.bebidas));
      setAviso(textos.bebidasPerfilSalvas);
    } catch {
      setErro(textos.falhaConcluir);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <main className="pagina">
      <p className="marca">
        <IconeClay nome="festa" tamanho="sm" />
        {textos.marca}
      </p>
      <div className="entra-tela">
        <p className="walkthrough-atalho">
          <Link href="/">
            <TextoComIcone icone="voltar">{textos.seusEventos}</TextoComIcone>
          </Link>
        </p>
        <h1>{textos.perfil}</h1>
        <p className="lead">{textos.perfilLead(inicial.nome)}</p>
        {erro ? (
          <p className="erro" role="alert">
            {traduzirErro(erro, idioma)}
          </p>
        ) : null}
        {aviso ? (
          <p className="ok" role="status">
            {aviso}
          </p>
        ) : null}
        <form className="bloco" onSubmit={(evento) => void salvar(evento)}>
          <h2 className="titulo-secao">{textos.bebidasHabituais}</h2>
          <p className="ajuda">{textos.ajudaBebidasPerfil}</p>
          <CamposBebidas idPrefixo="perfil" valor={bebidas} onChange={setBebidas} />
          <div className="acoes">
            <button className="botao" type="submit" disabled={salvando}>
              <TextoComIcone icone="salvar">{salvando ? textos.salvando : textos.salvarBebidas}</TextoComIcone>
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
