import {
  aplicarBebidasDoPerfilSeFaltar,
  buscarEvento,
  buscarParticipante,
  entrarOuAtualizarParticipante,
  entrarParticipanteExistente,
  montarEventoAberto,
} from "@/lib/eventos";
import { erro, json, lerJson, textoDoCampo } from "@/lib/http";
import { buscarOuRecuperarPessoa, cadastrarPessoaSeFaltar } from "@/lib/pessoas";
import { notificarOrganizadores } from "@/lib/notificacoes";
import { PRESENCA_PADRAO } from "@/lib/presenca";
import { eventoAceitaMudanca, statusEventoDe, textoEventoFechado } from "@/lib/status-evento";
import { abrirSessao, telefoneDaSessao } from "@/lib/sessao";
import { normalizarNome, normalizarTelefoneBrasileiro } from "@/lib/telefone";

export const dynamic = "force-dynamic";

export async function POST(request: Request, contexto: { params: Promise<{ id: string }> }) {
  const { id } = await contexto.params;
  const evento = await buscarEvento(id);
  if (!evento) {
    return erro("Evento não encontrado.", 404);
  }

  const status = statusEventoDe(evento.status);
  const eventoAberto = eventoAceitaMudanca(status);

  const corpo = await lerJson(request);
  const telefoneBruto = textoDoCampo(corpo, "telefone");
  const nomeBruto = textoDoCampo(corpo, "nome");
  if (telefoneBruto.length > 32 || nomeBruto.length > 120) {
    return erro("Telefone ou nome longos demais.", 400);
  }

  const telefone = normalizarTelefoneBrasileiro(telefoneBruto) ?? (await telefoneDaSessao());
  if (!telefone) {
    return erro("Telefone inválido. Use DDD e o número.", 400);
  }

  if (!nomeBruto.trim()) {
    const existente = await entrarParticipanteExistente(id, telefone);
    if (existente) {
      await cadastrarPessoaSeFaltar(telefone, existente.nome);
      const atual =
        existente.nome_confirmado === false ? await aplicarBebidasDoPerfilSeFaltar(existente) : existente;
      await abrirSessao(telefone);
      return json({ ...(await montarEventoAberto(evento, atual)), primeiraVez: false });
    }
    if (!eventoAberto) {
      return erro(textoEventoFechado(status), 409);
    }

    const pessoa = await buscarOuRecuperarPessoa(telefone);
    if (!pessoa) {
      return erro("Esse número ainda não tem conta. Toque em Cadastrar.", 409);
    }

    const entrada = await entrarOuAtualizarParticipante(id, telefone, pessoa.nome, PRESENCA_PADRAO);
    const participante = entrada.primeiraVez
      ? await aplicarBebidasDoPerfilSeFaltar(entrada.participante)
      : entrada.participante.nome_confirmado === false
        ? await aplicarBebidasDoPerfilSeFaltar(entrada.participante)
        : entrada.participante;
    if (entrada.primeiraVez) {
      await notificarOrganizadores(id, `${participante.nome} entrou na lista.`, "pessoas", participante.id);
    }
    await abrirSessao(telefone);
    return json({ ...(await montarEventoAberto(evento, participante)), primeiraVez: entrada.primeiraVez });
  }

  const nome = normalizarNome(nomeBruto);
  if (!nome) {
    return erro("Informe um nome com até 80 caracteres.", 400);
  }

  const jaEstava = await buscarParticipante(id, telefone);
  if (jaEstava) {
    await cadastrarPessoaSeFaltar(telefone, jaEstava.nome);
    const atual = jaEstava.nome_confirmado === false ? await aplicarBebidasDoPerfilSeFaltar(jaEstava) : jaEstava;
    await abrirSessao(telefone);
    return json({ ...(await montarEventoAberto(evento, atual)), primeiraVez: false });
  }
  if (!eventoAberto) {
    return erro(textoEventoFechado(status), 409);
  }

  const pessoa = (await buscarOuRecuperarPessoa(telefone)) ?? (await cadastrarPessoaSeFaltar(telefone, nome));
  const entrada = await entrarOuAtualizarParticipante(id, telefone, pessoa.nome, PRESENCA_PADRAO);
  const participante = entrada.primeiraVez
    ? await aplicarBebidasDoPerfilSeFaltar(entrada.participante)
    : entrada.participante.nome_confirmado === false
      ? await aplicarBebidasDoPerfilSeFaltar(entrada.participante)
      : entrada.participante;
  if (entrada.primeiraVez) {
    await notificarOrganizadores(id, `${participante.nome} entrou na lista.`, "pessoas", participante.id);
  }
  await abrirSessao(telefone);
  return json({ ...(await montarEventoAberto(evento, participante)), primeiraVez: entrada.primeiraVez });
}
