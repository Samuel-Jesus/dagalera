import { formatarDinheiro } from "@/lib/churrasco";
import { sql } from "@/lib/db";
import { enviarTextoEvolution, evolutionConfigurada } from "@/lib/evolution";
import { buscarEvento, custoPorPessoaDe } from "@/lib/eventos";
import { novoId } from "@/lib/ids";
import type { Idioma } from "@/lib/idioma";
import { textoData, textoQuandoLocal } from "@/lib/quando";
import { statusEventoDe } from "@/lib/status-evento";
import type { EnvioWhatsappPublico } from "@/lib/tipos";
import {
  tomWhatsappDe,
  type ContagemWhatsapp,
  type TipoWhatsapp,
  type TomWhatsapp,
} from "@/lib/whatsapp-tipos";

export type { ContagemWhatsapp, TipoWhatsapp, TomWhatsapp };

type PessoaWhatsapp = {
  id: string;
  nome: string;
  telefone: string | null;
  pago: boolean;
  isento: boolean;
  nome_confirmado: boolean;
  whatsapp_recusado: boolean;
};

type TarefaWhatsapp = {
  id: string;
  titulo: string;
  feita: boolean;
  prazo: string | null;
  responsaveis: { id: string; nome: string }[];
};

function numeroWhatsapp(telefone: string): string {
  return telefone.startsWith("55") ? telefone : `55${telefone}`;
}

function primeiroNome(nome: string): string {
  return nome.trim().split(/\s+/)[0] || nome;
}

async function pessoasDoEvento(eventoId: string): Promise<PessoaWhatsapp[]> {
  return sql<PessoaWhatsapp>(
    `select id, nome, telefone, pago, isento, nome_confirmado, whatsapp_recusado
     from participantes
     where evento_id = $1
     order by criado_em asc, nome asc`,
    [eventoId],
  );
}

async function tarefasDoEvento(eventoId: string): Promise<TarefaWhatsapp[]> {
  const tarefas = await sql<{ id: string; titulo: string; feita: boolean; prazo: string | Date | null }>(
    `select id, titulo, feita, prazo::text as prazo
     from tarefas
     where evento_id = $1
     order by criado_em asc, titulo asc`,
    [eventoId],
  );
  const responsaveis = await sql<{ tarefa_id: string; id: string; nome: string }>(
    `select r.tarefa_id, p.id, p.nome
     from tarefa_responsaveis r
     inner join participantes p on p.id = r.participante_id
     inner join tarefas t on t.id = r.tarefa_id
     where t.evento_id = $1
     order by p.nome asc`,
    [eventoId],
  );
  return tarefas.map((tarefa) => ({
    id: tarefa.id,
    titulo: tarefa.titulo,
    feita: Boolean(tarefa.feita),
    prazo: tarefa.prazo ? String(tarefa.prazo).slice(0, 10) : null,
    responsaveis: responsaveis
      .filter((linha) => linha.tarefa_id === tarefa.id)
      .map((linha) => ({ id: linha.id, nome: linha.nome })),
  }));
}

function podeReceberWhatsapp(pessoa: PessoaWhatsapp): boolean {
  return Boolean(pessoa.telefone) && !pessoa.whatsapp_recusado;
}

function confirmadasComTelefone(pessoas: PessoaWhatsapp[]): PessoaWhatsapp[] {
  return pessoas.filter((pessoa) => pessoa.nome_confirmado !== false && podeReceberWhatsapp(pessoa));
}

function destinatariosDoTipo(
  tipo: TipoWhatsapp,
  pessoas: PessoaWhatsapp[],
  tarefas: TarefaWhatsapp[],
  evento: { status: string | null; quando_data: string | null; local_evento: string | null; custo: number | null },
): PessoaWhatsapp[] {
  if (tipo === "pagamento") {
    if (evento.custo == null) return [];
    return confirmadasComTelefone(pessoas).filter((pessoa) => !pessoa.pago && !pessoa.isento);
  }
  if (tipo === "tarefas") {
    const pendentes = tarefas.filter((tarefa) => !tarefa.feita && tarefa.responsaveis.length === 0);
    return pendentes.length === 0 ? [] : confirmadasComTelefone(pessoas);
  }
  if (tipo === "prazo") {
    const comPrazo = tarefas.filter((tarefa) => !tarefa.feita && tarefa.prazo);
    if (comPrazo.length === 0) return [];
    const ids = new Set<string>();
    let semDono = false;
    for (const tarefa of comPrazo) {
      if (tarefa.responsaveis.length === 0) semDono = true;
      for (const pessoa of tarefa.responsaveis) ids.add(pessoa.id);
    }
    const confirmadas = confirmadasComTelefone(pessoas);
    if (semDono) return confirmadas;
    return confirmadas.filter((pessoa) => ids.has(pessoa.id));
  }
  if (tipo === "quando") {
    if (!evento.quando_data && !evento.local_evento) return [];
    return confirmadasComTelefone(pessoas);
  }
  if (tipo === "confirmacao") {
    return pessoas.filter((pessoa) => pessoa.nome_confirmado === false && podeReceberWhatsapp(pessoa));
  }
  if (statusEventoDe(evento.status) !== "finalizado" || evento.custo == null) return [];
  return confirmadasComTelefone(pessoas);
}

function listaTitulos(tarefas: TarefaWhatsapp[]): string {
  return tarefas.map((tarefa) => tarefa.titulo).join(", ");
}

function textoPagamento(tom: TomWhatsapp, nome: string, evento: string, valor: string, idioma: Idioma): string {
  if (idioma === "en") {
    if (tom === "rustico") return `${nome}, the payment for ${evento} is still open: ${valor}.`;
    if (tom === "brincadeira") return `${nome}, the deal for ${evento} is still open: ${valor}. Can we settle it?`;
    return `Hi, ${nome}. In the event ${evento}, the amount per person is ${valor} and your payment has not been marked yet. When you can, sort it out with the organizer.`;
  }
  if (tom === "rustico") return `${nome}, falta o pagamento de ${evento}: ${valor}.`;
  if (tom === "brincadeira") {
    return `${nome}, o combinado de ${evento} ainda está em aberto: ${valor}. Bora acertar?`;
  }
  return `Olá, ${nome}. No evento ${evento}, o valor por pessoa é ${valor} e o seu pagamento ainda não foi marcado. Quando puder, combine com quem organiza.`;
}

function textoTarefas(tom: TomWhatsapp, nome: string, evento: string, tarefas: string, idioma: Idioma): string {
  if (idioma === "en") {
    if (tom === "rustico") return `${nome}, in ${evento} someone is still needed for: ${tarefas}.`;
    if (tom === "brincadeira") return `${nome}, ${evento} still has a task with no owner: ${tarefas}. Who takes it?`;
    return `Hi, ${nome}. In the event ${evento}, these tasks still have nobody assigned: ${tarefas}. If you can, take one of them in the app.`;
  }
  if (tom === "rustico") return `${nome}, em ${evento} ainda falta alguém para: ${tarefas}.`;
  if (tom === "brincadeira") {
    return `${nome}, ${evento} ainda tem tarefa sem dono: ${tarefas}. Quem pega?`;
  }
  return `Olá, ${nome}. No evento ${evento}, estas tarefas ainda não têm quem faça: ${tarefas}. Se puder, assuma uma delas no app.`;
}

function textoPrazo(tom: TomWhatsapp, nome: string, evento: string, tarefas: string, idioma: Idioma): string {
  if (idioma === "en") {
    if (tom === "rustico") return `${nome}, a due date is coming in ${evento}: ${tarefas}.`;
    if (tom === "brincadeira") return `${nome}, the clock of ${evento} is already watching these tasks: ${tarefas}.`;
    return `Hi, ${nome}. In the event ${evento}, these tasks have a due date: ${tarefas}. Check the date and the progress in the app.`;
  }
  if (tom === "rustico") return `${nome}, prazo chegando em ${evento}: ${tarefas}.`;
  if (tom === "brincadeira") {
    return `${nome}, o relógio de ${evento} já está de olho nestas tarefas: ${tarefas}.`;
  }
  return `Olá, ${nome}. No evento ${evento}, estas tarefas têm limite de data: ${tarefas}. Confira o prazo e o andamento no app.`;
}

function textoQuando(
  tom: TomWhatsapp,
  nome: string,
  evento: string,
  quando: string,
  link: string,
  idioma: Idioma,
): string {
  if (idioma === "en") {
    if (tom === "rustico") return `${nome}, ${evento}: ${quando}. ${link}`;
    if (tom === "brincadeira") return `${nome}, mark this: ${evento} is ${quando}. ${link}`;
    return `Hi, ${nome}. Reminder for the event ${evento}: ${quando}. The link is ${link}`;
  }
  if (tom === "rustico") return `${nome}, ${evento}: ${quando}. ${link}`;
  if (tom === "brincadeira") return `${nome}, marca aí: ${evento} é ${quando}. ${link}`;
  return `Olá, ${nome}. Lembrete do evento ${evento}: ${quando}. O link é ${link}`;
}

function textoConfirmacao(tom: TomWhatsapp, nome: string, evento: string, link: string, idioma: Idioma): string {
  if (idioma === "en") {
    if (tom === "rustico") return `${nome}, attendance still needs to be confirmed in ${evento}. ${link}`;
    if (tom === "brincadeira") return `${nome}, ${evento} already put you on the list. You just need to confirm: ${link}`;
    return `Hi, ${nome}. You were added to the event ${evento} and have not confirmed attendance yet. When you can, join with this link: ${link}`;
  }
  if (tom === "rustico") return `${nome}, falta confirmar presença em ${evento}. ${link}`;
  if (tom === "brincadeira") return `${nome}, ${evento} já te colocou na lista. Só falta você confirmar: ${link}`;
  return `Olá, ${nome}. Você foi adicionada ao evento ${evento} e ainda não confirmou presença. Quando puder, entre por este link: ${link}`;
}

function textoGastos(
  tom: TomWhatsapp,
  nome: string,
  evento: string,
  valor: string,
  situacao: string,
  idioma: Idioma,
): string {
  if (idioma === "en") {
    if (tom === "rustico") return `${nome}, expenses for ${evento}: ${valor} per person. ${situacao}`;
    if (tom === "brincadeira") return `${nome}, we closed the bill for ${evento}: ${valor} per person. ${situacao}`;
    return `Hi, ${nome}. The event ${evento} is over. The split came to ${valor} per person. ${situacao}`;
  }
  if (tom === "rustico") return `${nome}, gastos de ${evento}: ${valor} por pessoa. ${situacao}`;
  if (tom === "brincadeira") {
    return `${nome}, fechamos a conta de ${evento}: ${valor} por pessoa. ${situacao}`;
  }
  return `Olá, ${nome}. O evento ${evento} terminou. A divisão ficou em ${valor} por pessoa. ${situacao}`;
}

function situacaoPagamento(pessoa: PessoaWhatsapp, idioma: Idioma): string {
  if (idioma === "en") {
    if (pessoa.isento) return "You were exempt in this event.";
    if (pessoa.pago) return "Your payment is already marked.";
    return "Your payment has not been marked yet.";
  }
  if (pessoa.isento) return "Você ficou isento neste evento.";
  if (pessoa.pago) return "Seu pagamento já está marcado.";
  return "Seu pagamento ainda não foi marcado.";
}

function contextoDaMensagem(
  evento: {
    nome: string;
    quando_data: string | null;
    quando_hora: string | null;
    local_evento: string | null;
  },
  tarefas: TarefaWhatsapp[],
  custo: number | null,
  link: string,
  idioma: Idioma,
) {
  return {
    evento: evento.nome,
    valor: custo == null ? "" : formatarDinheiro(custo),
    quando: textoQuandoLocal(
      {
        data: evento.quando_data,
        hora: evento.quando_hora ? evento.quando_hora.slice(0, 5) : null,
        local: evento.local_evento,
      },
      idioma,
    ),
    link,
    tarefasSemDono: listaTitulos(tarefas.filter((tarefa) => !tarefa.feita && tarefa.responsaveis.length === 0)),
    tarefasComPrazo: tarefas
      .filter((tarefa) => !tarefa.feita && tarefa.prazo)
      .map((tarefa) => `${tarefa.titulo} ${idioma === "en" ? "by" : "até"} ${textoData(tarefa.prazo)}`)
      .join(", "),
  };
}

function textoDaMensagem(
  tipo: TipoWhatsapp,
  tom: TomWhatsapp,
  pessoa: PessoaWhatsapp,
  contexto: {
    evento: string;
    valor: string;
    quando: string;
    link: string;
    tarefasSemDono: string;
    tarefasComPrazo: string;
  },
  idioma: Idioma,
): string {
  const nome = primeiroNome(pessoa.nome);
  if (tipo === "pagamento") return textoPagamento(tom, nome, contexto.evento, contexto.valor, idioma);
  if (tipo === "tarefas") return textoTarefas(tom, nome, contexto.evento, contexto.tarefasSemDono, idioma);
  if (tipo === "prazo") return textoPrazo(tom, nome, contexto.evento, contexto.tarefasComPrazo, idioma);
  if (tipo === "quando") return textoQuando(tom, nome, contexto.evento, contexto.quando, contexto.link, idioma);
  if (tipo === "confirmacao") return textoConfirmacao(tom, nome, contexto.evento, contexto.link, idioma);
  return textoGastos(tom, nome, contexto.evento, contexto.valor, situacaoPagamento(pessoa, idioma), idioma);
}

export async function previasWhatsapp(
  eventoId: string,
  link: string,
  idioma: Idioma = "pt",
): Promise<Record<TipoWhatsapp, string>> {
  const vazio = {
    pagamento: "",
    tarefas: "",
    prazo: "",
    quando: "",
    confirmacao: "",
    gastos: "",
  };
  const evento = await buscarEvento(eventoId);
  if (!evento) return vazio;
  const tarefas = await tarefasDoEvento(eventoId);
  const custo = custoPorPessoaDe(evento);
  const tom = tomWhatsappDe(evento.whatsapp_tom);
  const contexto = contextoDaMensagem(evento, tarefas, custo, link, idioma);
  const amostra: PessoaWhatsapp = {
    id: "",
    nome: "Ana",
    telefone: null,
    pago: false,
    isento: false,
    nome_confirmado: true,
    whatsapp_recusado: false,
  };
  return {
    pagamento: textoDaMensagem("pagamento", tom, amostra, contexto, idioma),
    tarefas: textoDaMensagem("tarefas", tom, amostra, contexto, idioma),
    prazo: textoDaMensagem("prazo", tom, amostra, contexto, idioma),
    quando: textoDaMensagem("quando", tom, amostra, contexto, idioma),
    confirmacao: textoDaMensagem("confirmacao", tom, amostra, contexto, idioma),
    gastos: textoDaMensagem("gastos", tom, amostra, contexto, idioma),
  };
}

export async function contarDestinatariosWhatsapp(eventoId: string): Promise<ContagemWhatsapp> {
  const evento = await buscarEvento(eventoId);
  const vazio: ContagemWhatsapp = {
    pagamento: 0,
    tarefas: 0,
    prazo: 0,
    quando: 0,
    confirmacao: 0,
    gastos: 0,
  };
  if (!evento) return vazio;
  const [pessoas, tarefas] = await Promise.all([pessoasDoEvento(eventoId), tarefasDoEvento(eventoId)]);
  const base = {
    status: evento.status,
    quando_data: evento.quando_data,
    local_evento: evento.local_evento,
    custo: custoPorPessoaDe(evento),
  };
  return {
    pagamento: destinatariosDoTipo("pagamento", pessoas, tarefas, base).length,
    tarefas: destinatariosDoTipo("tarefas", pessoas, tarefas, base).length,
    prazo: destinatariosDoTipo("prazo", pessoas, tarefas, base).length,
    quando: destinatariosDoTipo("quando", pessoas, tarefas, base).length,
    confirmacao: destinatariosDoTipo("confirmacao", pessoas, tarefas, base).length,
    gastos: destinatariosDoTipo("gastos", pessoas, tarefas, base).length,
  };
}

export async function dispararWhatsapp(
  eventoId: string,
  tipo: TipoWhatsapp,
  link: string,
  idioma: Idioma = "pt",
): Promise<{ ok: true; enviadas: number; falhas: number } | { ok: false; erro: string; status: number }> {
  const evento = await buscarEvento(eventoId);
  if (!evento) return { ok: false, erro: "Evento não encontrado.", status: 404 };
  if (!evento.whatsapp_ativo) {
    return { ok: false, erro: "O WhatsApp deste evento está desligado.", status: 409 };
  }
  if (!evolutionConfigurada()) {
    return { ok: false, erro: "A Evolution API ainda não está configurada neste app.", status: 503 };
  }

  const [pessoas, tarefas] = await Promise.all([pessoasDoEvento(eventoId), tarefasDoEvento(eventoId)]);
  const custo = custoPorPessoaDe(evento);
  const destinatarios = destinatariosDoTipo(tipo, pessoas, tarefas, {
    status: evento.status,
    quando_data: evento.quando_data,
    local_evento: evento.local_evento,
    custo,
  });
  if (destinatarios.length === 0) {
    return { ok: false, erro: "Não há ninguém para receber esta mensagem agora.", status: 400 };
  }

  const tom = tomWhatsappDe(evento.whatsapp_tom);
  const contexto = contextoDaMensagem(evento, tarefas, custo, link, idioma);

  let enviadas = 0;
  let falhas = 0;
  for (const pessoa of destinatarios) {
    if (!pessoa.telefone) continue;
    const texto = textoDaMensagem(tipo, tom, pessoa, contexto, idioma);
    const saiu = await enviarTextoEvolution(numeroWhatsapp(pessoa.telefone), texto);
    await sql(
      `insert into whatsapp_envios (id, evento_id, participante_id, destinatario_nome, tipo, mensagem, enviada)
       values ($1, $2, $3, $4, $5, $6, $7)`,
      [novoId(), eventoId, pessoa.id, pessoa.nome, tipo, texto, saiu],
    );
    if (saiu) enviadas += 1;
    else falhas += 1;
  }

  if (enviadas === 0) {
    return { ok: false, erro: "Não foi possível enviar pelo WhatsApp. Tente de novo.", status: 502 };
  }
  return { ok: true, enviadas, falhas };
}

function instantePublico(valor: Date | string): string {
  if (valor instanceof Date) return valor.toISOString();
  const data = new Date(valor);
  return Number.isNaN(data.getTime()) ? String(valor) : data.toISOString();
}

export async function listarHistoricoWhatsapp(eventoId: string): Promise<EnvioWhatsappPublico[]> {
  const linhas = await sql<{
    id: string;
    tipo: string;
    mensagem: string;
    destinatario_nome: string;
    enviada: boolean;
    criado_em: Date | string;
  }>(
    `select id, tipo, mensagem, destinatario_nome, enviada, criado_em
     from whatsapp_envios
     where evento_id = $1
     order by criado_em desc, id desc
     limit 100`,
    [eventoId],
  );
  return linhas.map((linha) => ({
    id: linha.id,
    tipo: linha.tipo,
    mensagem: linha.mensagem,
    destinatario: linha.destinatario_nome,
    enviada: Boolean(linha.enviada),
    criadoEm: instantePublico(linha.criado_em),
  }));
}
