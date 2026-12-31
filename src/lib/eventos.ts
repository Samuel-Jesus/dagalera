import { areasDe, type AreasEvento } from "@/lib/areas-evento";
import { bebidasDeLinha, bebidasParaGravar, type DadosBebidas } from "@/lib/bebidas";
import { origemValida, type OrigemBrincadeira } from "@/lib/brincadeiras";
import {
  calcularChurrasco,
  composicaoDaLista,
  contarBebidasDaLista,
  lerPrecosSalvos,
  totalDaComposicao,
  NOME_PRECO,
  PRECOS_PADRAO,
  precoDoItem,
  totaisDaListaChurrasco,
  type PrecosChurrasco,
} from "@/lib/churrasco";
import { sql } from "@/lib/db";
import { novoId } from "@/lib/ids";
import type { Idioma } from "@/lib/idioma";
import { PRESENCA_PADRAO, type DadosPresenca, type PerfilPresenca } from "@/lib/presenca";
import { nomeCalculoExibido, textoQuantidadeCalculo } from "@/lib/textos";
import type { DadosQuando } from "@/lib/quando";
import { statusEventoDe, type StatusEvento } from "@/lib/status-evento";
import { lerTagsSalvas, mesmaTag, TAG_CHURRASCO, tagsParaSalvar } from "@/lib/tags-item";
import type {
  BrincadeiraPublica,
  EventoAberto,
  EventoResumo,
  ItemPublico,
  NotaCompraPublica,
  PessoaPublica,
  PresencaPublica,
  TarefaPublica,
} from "@/lib/tipos";
import { listarNotificacoes } from "@/lib/notificacoes";
import { buscarPessoa } from "@/lib/pessoas";

type EventoLinha = {
  id: string;
  nome: string;
  organizador_telefone: string;
  quando_data: string | null;
  quando_hora: string | null;
  local_evento: string | null;
  churrasco_pessoas: number | null;
  churrasco_bebem_cerveja: number | null;
  churrasco_precos: string | null;
  churrasco_lista_assinatura: string | null;
  custo_por_pessoa: string | number | null;
  chave_pix: string | null;
  aviso: string | null;
  status: string | null;
  whatsapp_ativo: boolean;
  whatsapp_tom: string | null;
  area_pessoas: boolean;
  area_compras: boolean;
  area_tarefas: boolean;
  area_brincadeiras: boolean;
  area_churrasco: boolean;
};

const COLUNAS_EVENTO = `id, nome, organizador_telefone, quando_data, quando_hora, local_evento,
  churrasco_pessoas, churrasco_bebem_cerveja, churrasco_precos, churrasco_lista_assinatura,
  custo_por_pessoa, chave_pix, aviso, status, whatsapp_ativo, whatsapp_tom,
  area_pessoas, area_compras, area_tarefas, area_brincadeiras, area_churrasco`;

export function eventoPublico(evento: EventoLinha): EventoResumo {
  return {
    id: evento.id,
    nome: evento.nome,
    data: evento.quando_data,
    hora: evento.quando_hora ? evento.quando_hora.slice(0, 5) : null,
    local: evento.local_evento,
    status: statusEventoDe(evento.status),
    naoLidas: 0,
    faltaPagar: null,
    areaPessoas: evento.area_pessoas,
  };
}

type ParticipanteLinha = {
  id: string;
  evento_id: string;
  telefone: string | null;
  nome: string;
  perfil: string;
  come_carne: boolean;
  acompanhantes_adultos: number;
  acompanhantes_criancas: number;
  acompanhantes_sem_carne: number;
  pago: boolean;
  valor_pago: string | number | null;
  isento: boolean;
  nome_confirmado: boolean;
  organizador: boolean;
  whatsapp_recusado: boolean;
  bebidas_marcadas: boolean;
  bebe_cerveja: boolean;
  bebe_refrigerante: boolean;
  bebe_agua: boolean;
  outra_bebida: string | null;
};

const COLUNAS_PARTICIPANTE = `id, evento_id, telefone, nome, perfil, come_carne,
  acompanhantes_adultos, acompanhantes_criancas, acompanhantes_sem_carne, pago, valor_pago, isento, nome_confirmado, organizador,
  whatsapp_recusado, bebidas_marcadas, bebe_cerveja, bebe_refrigerante, bebe_agua, outra_bebida`;

function perfilDe(valor: string): PerfilPresenca {
  return valor === "crianca" ? "crianca" : "adulto";
}

function presencaPublica(linha: ParticipanteLinha): PresencaPublica {
  return {
    id: linha.id,
    nome: linha.nome,
    perfil: perfilDe(linha.perfil),
    comeCarne: Boolean(linha.come_carne),
    acompanhantesAdultos: Number(linha.acompanhantes_adultos ?? 0),
    acompanhantesCriancas: Number(linha.acompanhantes_criancas ?? 0),
    acompanhantesSemCarne: Number(linha.acompanhantes_sem_carne ?? 0),
    pago: Boolean(linha.pago),
    valorPago: valorPagoDe(linha.valor_pago),
    isento: Boolean(linha.isento),
    nomeConfirmado: linha.nome_confirmado !== false,
    organizador: Boolean(linha.organizador),
    temTelefone: Boolean(linha.telefone),
    whatsappRecusado: Boolean(linha.whatsapp_recusado),
  };
}

function bebidasPublicas(linha: ParticipanteLinha): DadosBebidas {
  return bebidasDeLinha(linha);
}

export function participanteEhOrganizador(participante: { organizador?: boolean }): boolean {
  return Boolean(participante.organizador);
}

export function custoPorPessoaDe(evento: EventoLinha): number | null {
  if (evento.custo_por_pessoa == null || evento.custo_por_pessoa === "") return null;
  const valor = Number(evento.custo_por_pessoa);
  return Number.isFinite(valor) ? valor : null;
}

export function valorPagoDe(valor: string | number | null | undefined): number | null {
  if (valor == null || valor === "") return null;
  const numero = Number(valor);
  if (!Number.isFinite(numero) || numero <= 0) return null;
  return Math.round(numero * 100) / 100;
}

export async function buscarEvento(eventoId: string): Promise<EventoLinha | null> {
  const linhas = await sql<EventoLinha>(
    `select ${COLUNAS_EVENTO}
     from eventos where id = $1`,
    [eventoId],
  );
  return linhas[0] ?? null;
}

export async function listarEventosDaPessoa(telefone: string): Promise<EventoResumo[]> {
  const linhas = await sql<{
    id: string;
    nome: string;
    data: string | null;
    hora: string | null;
    local: string | null;
    status: string | null;
    nao_lidas: string | number;
    custo_por_pessoa: string | number | null;
    pago: boolean;
    isento: boolean;
    area_pessoas: boolean;
  }>(
    `select e.id, e.nome, e.quando_data as data, e.quando_hora as hora, e.local_evento as local,
            e.status, e.custo_por_pessoa, e.area_pessoas, p.pago, p.isento,
            (
              select count(*)
              from notificacoes n
              where n.participante_id = p.id and n.lida = false
            ) as nao_lidas
     from eventos e
     inner join participantes p on p.evento_id = e.id
     where p.telefone = $1
     order by
       case e.status
         when 'acontecendo' then 0
         when 'planejando' then 1
         when 'finalizado' then 2
         else 3
       end,
       e.criado_em desc`,
    [telefone],
  );
  return linhas.map((linha) => ({
    id: linha.id,
    nome: linha.nome,
    data: linha.data,
    hora: linha.hora ? linha.hora.slice(0, 5) : linha.hora,
    local: linha.local,
    status: statusEventoDe(linha.status),
    naoLidas: Number(linha.nao_lidas) || 0,
    faltaPagar: faltaPagarDe(linha.custo_por_pessoa, linha.pago, linha.isento),
    areaPessoas: linha.area_pessoas !== false,
  }));
}

function faltaPagarDe(
  custo: string | number | null,
  pago: boolean,
  isento: boolean,
): number | null {
  if (pago || isento || custo == null || custo === "") return null;
  const valor = Number(custo);
  return Number.isFinite(valor) && valor > 0 ? valor : null;
}

export async function buscarParticipante(
  eventoId: string,
  telefone: string,
): Promise<ParticipanteLinha | null> {
  const linhas = await sql<ParticipanteLinha>(
    `select ${COLUNAS_PARTICIPANTE}
     from participantes
     where evento_id = $1 and telefone = $2`,
    [eventoId, telefone],
  );
  return linhas[0] ?? null;
}

export async function buscarParticipantePorId(
  eventoId: string,
  participanteId: string,
): Promise<ParticipanteLinha | null> {
  const linhas = await sql<ParticipanteLinha>(
    `select ${COLUNAS_PARTICIPANTE}
     from participantes
     where evento_id = $1 and id = $2`,
    [eventoId, participanteId],
  );
  return linhas[0] ?? null;
}

export async function entrarParticipanteExistente(
  eventoId: string,
  telefone: string,
): Promise<ParticipanteLinha | null> {
  return buscarParticipante(eventoId, telefone);
}

export async function entrarOuAtualizarParticipante(
  eventoId: string,
  telefone: string,
  nome: string,
  presenca: DadosPresenca = PRESENCA_PADRAO,
): Promise<{ participante: ParticipanteLinha; primeiraVez: boolean }> {
  const existente = await buscarParticipante(eventoId, telefone);
  if (existente) {
    await sql(
      `update participantes
       set nome = $1, atualizado_em = now()
       where id = $2`,
      [nome, existente.id],
    );
    return {
      primeiraVez: false,
      participante: { ...existente, nome },
    };
  }

  const id = novoId();
  const evento = await buscarEvento(eventoId);
  const organiza = evento?.organizador_telefone === telefone;
  await sql(
    `insert into participantes (
       id, evento_id, telefone, nome, perfil, come_carne,
       acompanhantes_adultos, acompanhantes_criancas, acompanhantes_sem_carne, organizador
     ) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
    [
      id,
      eventoId,
      telefone,
      nome,
      presenca.perfil,
      presenca.comeCarne,
      presenca.acompanhantesAdultos,
      presenca.acompanhantesCriancas,
      presenca.acompanhantesSemCarne,
      organiza,
    ],
  );
  return {
    primeiraVez: true,
    participante: {
      id,
      evento_id: eventoId,
      telefone,
      nome,
      perfil: presenca.perfil,
      come_carne: presenca.comeCarne,
      acompanhantes_adultos: presenca.acompanhantesAdultos,
      acompanhantes_criancas: presenca.acompanhantesCriancas,
      acompanhantes_sem_carne: presenca.acompanhantesSemCarne,
      pago: false,
      valor_pago: null,
      isento: false,
      nome_confirmado: true,
      organizador: organiza,
      whatsapp_recusado: false,
      bebidas_marcadas: false,
      bebe_cerveja: false,
      bebe_refrigerante: false,
      bebe_agua: false,
      outra_bebida: null,
    },
  };
}

export async function adicionarParticipantePendente(
  eventoId: string,
  telefone: string | null,
  nome: string,
  isento = false,
  organizador = false,
): Promise<ParticipanteLinha> {
  const id = novoId();
  const nomeConfirmado = telefone == null;
  const organiza = Boolean(organizador) && telefone != null;
  await sql(
    `insert into participantes (
       id, evento_id, telefone, nome, perfil, come_carne,
       acompanhantes_adultos, acompanhantes_criancas, acompanhantes_sem_carne, isento, nome_confirmado, organizador
     ) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
    [
      id,
      eventoId,
      telefone,
      nome,
      PRESENCA_PADRAO.perfil,
      PRESENCA_PADRAO.comeCarne,
      PRESENCA_PADRAO.acompanhantesAdultos,
      PRESENCA_PADRAO.acompanhantesCriancas,
      PRESENCA_PADRAO.acompanhantesSemCarne,
      isento,
      nomeConfirmado,
      organiza,
    ],
  );
  return {
    id,
    evento_id: eventoId,
    telefone,
    nome,
    perfil: PRESENCA_PADRAO.perfil,
    come_carne: PRESENCA_PADRAO.comeCarne,
    acompanhantes_adultos: PRESENCA_PADRAO.acompanhantesAdultos,
    acompanhantes_criancas: PRESENCA_PADRAO.acompanhantesCriancas,
    acompanhantes_sem_carne: PRESENCA_PADRAO.acompanhantesSemCarne,
    pago: false,
    valor_pago: null,
    isento,
    nome_confirmado: nomeConfirmado,
    organizador: organiza,
    whatsapp_recusado: false,
    bebidas_marcadas: false,
    bebe_cerveja: false,
    bebe_refrigerante: false,
    bebe_agua: false,
    outra_bebida: null,
  };
}

export async function criarEvento(
  nomeEvento: string,
  telefone: string,
  nomePessoa: string,
  quando: DadosQuando = { data: null, hora: null, local: null },
  areas: AreasEvento = {
    pessoas: true,
    compras: true,
    tarefas: true,
    brincadeiras: true,
    churrasco: true,
  },
  churrasco?: { itens: (keyof PrecosChurrasco)[]; pessoas: number | null },
  idioma: Idioma = "pt",
): Promise<EventoResumo> {
  const id = novoId();
  await sql(
    `insert into eventos (
       id, nome, organizador_telefone, quando_data, quando_hora, local_evento, status,
       area_pessoas, area_compras, area_tarefas, area_brincadeiras, area_churrasco, churrasco_pessoas
     )
     values ($1, $2, $3, $4, $5, $6, 'planejando', $7, $8, $9, $10, $11, $12)`,
    [
      id,
      nomeEvento,
      telefone,
      quando.data,
      quando.hora,
      quando.local,
      areas.pessoas,
      areas.compras,
      areas.tarefas,
      areas.brincadeiras,
      areas.churrasco,
      areas.churrasco ? (churrasco?.pessoas ?? null) : null,
    ],
  );
  const criado = await entrarOuAtualizarParticipante(id, telefone, nomePessoa, PRESENCA_PADRAO);
  await aplicarBebidasDoPerfilSeFaltar(criado.participante);
  if (areas.churrasco && churrasco && churrasco.itens.length > 0) {
    await montarListaDoChurrasco(id, churrasco.itens, churrasco.pessoas, idioma);
  }
  return {
    id,
    nome: nomeEvento,
    data: quando.data,
    hora: quando.hora,
    local: quando.local,
    status: "planejando",
    naoLidas: 0,
    faltaPagar: null,
    areaPessoas: areas.pessoas,
  };
}

export async function atualizarQuandoEvento(eventoId: string, quando: DadosQuando): Promise<void> {
  await sql(
    `update eventos
     set quando_data = $1, quando_hora = $2, local_evento = $3
     where id = $4`,
    [quando.data, quando.hora, quando.local, eventoId],
  );
}

export async function atualizarNomeEvento(eventoId: string, nome: string): Promise<void> {
  await sql("update eventos set nome = $1 where id = $2", [nome, eventoId]);
}

export async function atualizarAreasEvento(eventoId: string, areas: AreasEvento): Promise<void> {
  await sql(
    `update eventos
     set area_pessoas = $1,
         area_compras = $2,
         area_tarefas = $3,
         area_brincadeiras = $4,
         area_churrasco = $5
     where id = $6`,
    [areas.pessoas, areas.compras, areas.tarefas, areas.brincadeiras, areas.churrasco, eventoId],
  );
}

function contagemBebidasDasLinhas(linhas: ParticipanteLinha[], bebemCerveja: number, extrasAdultos = 0) {
  return contarBebidasDaLista(
    linhas.map((linha) => ({
      nome: linha.nome,
      perfil: perfilDe(linha.perfil),
      acompanhantesAdultos: Number(linha.acompanhantes_adultos ?? 0),
      acompanhantesCriancas: Number(linha.acompanhantes_criancas ?? 0),
      bebidasMarcadas: Boolean(linha.bebidas_marcadas),
      bebeCerveja: Boolean(linha.bebe_cerveja),
      bebeRefrigerante: Boolean(linha.bebe_refrigerante),
      bebeAgua: Boolean(linha.bebe_agua),
      outraBebida: linha.outra_bebida,
    })),
    bebemCerveja,
    extrasAdultos,
  );
}

export async function montarListaDoChurrasco(
  eventoId: string,
  chaves: (keyof PrecosChurrasco)[],
  pessoas: number | null,
  idioma: Idioma = "pt",
): Promise<void> {
  const evento = await buscarEvento(eventoId);
  const linhas = await listarParticipantesLinhas(eventoId);
  const bebemCerveja = evento?.churrasco_bebem_cerveja == null ? 70 : Number(evento.churrasco_bebem_cerveja);
  const composicao = composicaoDaLista(linhas.map(presencaPublica));
  const extras = pessoas == null ? 0 : Math.max(0, Math.floor(pessoas) - totalDaComposicao(composicao));
  const plano =
    pessoas == null
      ? null
      : calcularChurrasco({
          composicao,
          pessoas,
          bebemCerveja,
          precos: evento ? lerPrecosSalvos(evento.churrasco_precos) : undefined,
          bebidas: contagemBebidasDasLinhas(linhas, bebemCerveja, extras),
        });
  for (const chave of [...chaves].reverse()) {
    const calculado = plano?.itens.find((item) => item.chave === chave);
    await criarItem(
      eventoId,
      nomeCalculoExibido(NOME_PRECO[chave], idioma),
      calculado?.quantidadeTexto ? textoQuantidadeCalculo(calculado.quantidadeTexto, idioma) : null,
      null,
      [TAG_CHURRASCO],
      calculado?.precoUnitario ?? PRECOS_PADRAO[chave],
    );
  }
}

export async function atualizarStatusEvento(eventoId: string, status: StatusEvento): Promise<void> {
  await sql("update eventos set status = $1 where id = $2", [status, eventoId]);
}

export async function apagarEvento(eventoId: string): Promise<void> {
  await sql("delete from eventos where id = $1", [eventoId]);
}

export function avisoDe(evento: EventoLinha): string {
  return evento.aviso?.trim() ?? "";
}

export async function atualizarAvisoEvento(eventoId: string, aviso: string | null): Promise<void> {
  await sql("update eventos set aviso = $1 where id = $2", [aviso, eventoId]);
}

export function whatsappAtivoDe(evento: EventoLinha): boolean {
  return Boolean(evento.whatsapp_ativo);
}

export function tomWhatsappDoEvento(evento: EventoLinha): "rustico" | "brincadeira" | "cordial" {
  if (evento.whatsapp_tom === "rustico" || evento.whatsapp_tom === "brincadeira") return evento.whatsapp_tom;
  return "cordial";
}

export async function atualizarRecusaWhatsapp(participanteId: string, recusado: boolean): Promise<void> {
  await sql(
    `update participantes
     set whatsapp_recusado = $1, atualizado_em = now()
     where id = $2`,
    [recusado, participanteId],
  );
}

export async function atualizarWhatsappEvento(
  eventoId: string,
  ativo: boolean,
  tom: "rustico" | "brincadeira" | "cordial",
): Promise<void> {
  await sql("update eventos set whatsapp_ativo = $1, whatsapp_tom = $2 where id = $3", [ativo, tom, eventoId]);
}

export async function atualizarCustoPorPessoa(eventoId: string, custo: number | null): Promise<void> {
  await sql("update eventos set custo_por_pessoa = $1 where id = $2", [custo, eventoId]);
}

export async function atualizarChavePix(eventoId: string, chavePix: string | null): Promise<void> {
  await sql("update eventos set chave_pix = $1 where id = $2", [chavePix, eventoId]);
}

export function chavePixDe(evento: EventoLinha): string | null {
  const chave = evento.chave_pix?.trim() ?? "";
  return chave === "" ? null : chave;
}

export async function atualizarPagamentoParticipante(
  participanteId: string,
  pago: boolean,
  valorPago: number | null = null,
): Promise<void> {
  await sql(
    `update participantes
     set pago = $1,
         valor_pago = $2,
         isento = case when $1 then false else isento end,
         atualizado_em = now()
     where id = $3`,
    [pago, pago ? valorPago : null, participanteId],
  );
}

export async function atualizarIsentoParticipante(participanteId: string, isento: boolean): Promise<void> {
  await sql(
    `update participantes
     set isento = $1,
         pago = case when $1 then false else pago end,
         valor_pago = case when $1 then null else valor_pago end,
         atualizado_em = now()
     where id = $2`,
    [isento, participanteId],
  );
}

export async function atualizarOrganizadorParticipante(
  participanteId: string,
  organizador: boolean,
): Promise<void> {
  await sql(
    `update participantes
     set organizador = $1, atualizado_em = now()
     where id = $2`,
    [organizador, participanteId],
  );
}

export async function contarOrganizadores(eventoId: string): Promise<number> {
  const linhas = await sql<{ total: string | number }>(
    `select count(*) as total
     from participantes
     where evento_id = $1 and organizador = true`,
    [eventoId],
  );
  return Number(linhas[0]?.total ?? 0);
}

export async function removerParticipante(participanteId: string): Promise<void> {
  await sql("delete from participantes where id = $1", [participanteId]);
}

export async function atualizarNomeParticipante(participanteId: string, nome: string): Promise<void> {
  await sql(
    `update participantes
     set nome = $1, nome_confirmado = true, atualizado_em = now()
     where id = $2`,
    [nome, participanteId],
  );
}

export async function atualizarPresencaParticipante(
  participanteId: string,
  presenca: DadosPresenca,
): Promise<void> {
  await sql(
    `update participantes
     set perfil = $1,
         come_carne = $2,
         acompanhantes_adultos = $3,
         acompanhantes_criancas = $4,
         acompanhantes_sem_carne = $5,
         atualizado_em = now()
     where id = $6`,
    [
      presenca.perfil,
      presenca.comeCarne,
      presenca.acompanhantesAdultos,
      presenca.acompanhantesCriancas,
      presenca.acompanhantesSemCarne,
      participanteId,
    ],
  );
}

async function listarParticipantesLinhas(eventoId: string): Promise<ParticipanteLinha[]> {
  return sql<ParticipanteLinha>(
    `select ${COLUNAS_PARTICIPANTE}
     from participantes
     where evento_id = $1
     order by criado_em asc, nome asc`,
    [eventoId],
  );
}

async function listarParticipantes(eventoId: string): Promise<PresencaPublica[]> {
  return (await listarParticipantesLinhas(eventoId)).map(presencaPublica);
}

export async function atualizarBebidasParticipante(participanteId: string, bebidas: DadosBebidas): Promise<void> {
  await sql(
    `update participantes
     set bebidas_marcadas = true,
         bebe_cerveja = $1,
         bebe_refrigerante = $2,
         bebe_agua = $3,
         outra_bebida = $4,
         atualizado_em = now()
     where id = $5`,
    [bebidas.cerveja, bebidas.refrigerante, bebidas.agua, bebidas.outra, participanteId],
  );
}

export async function aplicarBebidasDoPerfilSeFaltar(participante: ParticipanteLinha): Promise<ParticipanteLinha> {
  if (!participante.telefone || participante.bebidas_marcadas) return participante;
  const pessoa = await buscarPessoa(participante.telefone);
  if (!pessoa?.bebidas.marcadas) return participante;
  const bebidas = bebidasParaGravar(pessoa.bebidas, participante.perfil === "crianca");
  await atualizarBebidasParticipante(participante.id, bebidas);
  return {
    ...participante,
    bebidas_marcadas: true,
    bebe_cerveja: bebidas.cerveja,
    bebe_refrigerante: bebidas.refrigerante,
    bebe_agua: bebidas.agua,
    outra_bebida: bebidas.outra,
  };
}

async function listarItens(eventoId: string): Promise<ItemPublico[]> {
  const itens = await sql<{
    id: string;
    nome: string;
    quantidade: string | null;
    preco: string | number | null;
    observacao: string | null;
    tags: unknown;
    compra_feita: boolean;
  }>(
    `select id, nome, quantidade, preco, observacao, tags, compra_feita
     from itens
     where evento_id = $1
     order by criado_em desc, nome asc`,
    [eventoId],
  );

  const responsaveis = await sql<{
    item_id: string;
    id: string;
    nome: string;
  }>(
    `select r.item_id, p.id, p.nome
     from item_responsaveis r
     inner join participantes p on p.id = r.participante_id
     inner join itens i on i.id = r.item_id
     where i.evento_id = $1 and r.papel = 'comprar'
     order by p.nome asc`,
    [eventoId],
  );

  return itens.map((item) => ({
    id: item.id,
    nome: item.nome,
    quantidade: item.quantidade,
    preco: precoDoItem(item.preco),
    observacao: item.observacao,
    tags: lerTagsSalvas(item.tags),
    compraFeita: item.compra_feita,
    compradores: responsaveis
      .filter((linha) => linha.item_id === item.id)
      .map((linha) => ({ id: linha.id, nome: linha.nome })),
  }));
}

function instantePublico(valor: Date | string): string {
  if (valor instanceof Date) return valor.toISOString();
  const data = new Date(valor);
  return Number.isNaN(data.getTime()) ? String(valor) : data.toISOString();
}

async function listarNotasCompra(eventoId: string): Promise<NotaCompraPublica[]> {
  const notas = await sql<{
    id: string;
    nome: string | null;
    criado_por: string | null;
    criado_por_nome: string | null;
    criado_em: Date | string;
  }>(
    `select n.id, n.nome, n.criado_por, p.nome as criado_por_nome, n.criado_em
     from notas_compra n
     left join participantes p on p.id = n.criado_por
     where n.evento_id = $1
     order by n.criado_em desc, n.id desc`,
    [eventoId],
  );

  return notas.map((nota) => ({
    id: nota.id,
    nome: nota.nome,
    criadaPor:
      nota.criado_por && nota.criado_por_nome
        ? { id: nota.criado_por, nome: nota.criado_por_nome }
        : null,
    criadoEm: instantePublico(nota.criado_em),
  }));
}

async function listarBrincadeiras(eventoId: string, euId: string): Promise<BrincadeiraPublica[]> {
  const brincadeiras = await sql<{
    id: string;
    nome: string;
    url: string;
    origem: string;
    criado_por: string | null;
    criado_por_nome: string | null;
  }>(
    `select b.id, b.nome, b.url, b.origem, b.criado_por, p.nome as criado_por_nome
     from brincadeiras b
     left join participantes p on p.id = b.criado_por
     where b.evento_id = $1
     order by b.criado_em desc, b.nome asc`,
    [eventoId],
  );

  const votos = await sql<{ brincadeira_id: string; id: string; nome: string }>(
    `select v.brincadeira_id, p.id, p.nome
     from brincadeira_votos v
     inner join participantes p on p.id = v.participante_id
     inner join brincadeiras b on b.id = v.brincadeira_id
     where b.evento_id = $1
     order by p.nome asc`,
    [eventoId],
  );

  return brincadeiras
    .map((brincadeira) => {
      const votantes = votos
        .filter((linha) => linha.brincadeira_id === brincadeira.id)
        .map((linha) => ({ id: linha.id, nome: linha.nome }));
      return {
        id: brincadeira.id,
        nome: brincadeira.nome,
        url: brincadeira.url,
        origem: origemValida(brincadeira.origem),
        criadaPor:
          brincadeira.criado_por && brincadeira.criado_por_nome
            ? { id: brincadeira.criado_por, nome: brincadeira.criado_por_nome }
            : null,
        votos: votantes.length,
        euVotei: votantes.some((pessoa) => pessoa.id === euId),
        votantes,
      };
    })
    .sort((a, b) => b.votos - a.votos || a.nome.localeCompare(b.nome, "pt-BR"));
}

async function listarTarefas(eventoId: string): Promise<TarefaPublica[]> {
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
    feita: tarefa.feita,
    prazo: tarefa.prazo ? String(tarefa.prazo).slice(0, 10) : null,
    responsaveis: responsaveis
      .filter((linha) => linha.tarefa_id === tarefa.id)
      .map((linha) => ({ id: linha.id, nome: linha.nome })),
  }));
}

export async function montarEventoAberto(
  evento: EventoLinha,
  participante: ParticipanteLinha,
): Promise<EventoAberto> {
  const [linhasParticipantes, itens, notas, tarefas, brincadeiras, notificacoes] = await Promise.all([
    listarParticipantesLinhas(evento.id),
    listarItens(evento.id),
    listarNotasCompra(evento.id),
    listarTarefas(evento.id),
    listarBrincadeiras(evento.id, participante.id),
    listarNotificacoes(participante.id),
  ]);
  const participantes = linhasParticipantes.map(presencaPublica);

  const organiza = participanteEhOrganizador(participante);
  const participantesVisiveis = participantes.map((pessoa) => {
    const linha = linhasParticipantes.find((atual) => atual.id === pessoa.id);
    const visivel = organiza || pessoa.id === participante.id ? pessoa : { ...pessoa, valorPago: null };
    if (organiza && linha && !linha.telefone) {
      return { ...visivel, bebidas: bebidasPublicas(linha) };
    }
    return visivel;
  });

  const bebemCerveja = evento.churrasco_bebem_cerveja == null ? 70 : Number(evento.churrasco_bebem_cerveja);
  const plano = calcularChurrasco({
    composicao: composicaoDaLista(participantes),
    bebemCerveja,
    precos: lerPrecosSalvos(evento.churrasco_precos),
    bebidas: contagemBebidasDasLinhas(linhasParticipantes, bebemCerveja),
  });
  const linhaEu = linhasParticipantes.find((linha) => linha.id === participante.id) ?? participante;
  const totais = totaisDaListaChurrasco(itens, plano.pessoas || plano.pessoasLista, (tags) =>
    tags.some((tag) => mesmaTag(tag, TAG_CHURRASCO)),
  );

  return {
    autenticado: true,
    organizador: organiza,
    eu: { ...presencaPublica(linhaEu), bebidas: bebidasPublicas(linhaEu) },
    evento: eventoPublico(evento),
    aviso: avisoDe(evento),
    notificacoes,
    participantes: participantesVisiveis,
    itens,
    notas,
    tarefas,
    brincadeiras,
    pagamento: { custoPorPessoa: custoPorPessoaDe(evento), chavePix: chavePixDe(evento) },
    whatsapp: organiza ? { ativo: whatsappAtivoDe(evento), tom: tomWhatsappDoEvento(evento) } : null,
    areas: areasDe(evento),
    churrasco: {
      ...plano,
      totalGeral: itens.length === 0 ? plano.totalGeral : totais.totalGeral,
      totalPorPessoa: itens.length === 0 ? plano.totalPorPessoa : totais.totalPorPessoa,
      listaMontada: totais.itensMarcados > 0,
      listaDesatualizada: false,
      itensMarcados: totais.itensMarcados,
      itensSemPreco: totais.itensSemPreco,
    },
  };
}

export async function completarItensDoCalculo(
  eventoId: string,
  itens: { nome: string; quantidadeTexto: string; precoUnitario: number }[],
  idioma: Idioma = "pt",
): Promise<number> {
  let adicionados = 0;
  for (const item of [...itens].reverse()) {
    const nome = nomeCalculoExibido(item.nome, idioma);
    const quantidade = textoQuantidadeCalculo(item.quantidadeTexto, idioma);
    const existente = (await buscarItemPorNome(eventoId, nome)) ?? (await buscarItemPorNome(eventoId, item.nome));
    if (existente) continue;
    await criarItem(eventoId, nome, quantidade, null, [TAG_CHURRASCO], item.precoUnitario);
    adicionados += 1;
  }
  return adicionados;
}

export async function salvarAssinaturaLista(eventoId: string, assinatura: string): Promise<void> {
  await sql("update eventos set churrasco_lista_assinatura = $1 where id = $2", [assinatura, eventoId]);
}

export async function salvarChurrasco(
  eventoId: string,
  bebemCerveja: number,
  precos: PrecosChurrasco,
): Promise<void> {
  await sql(
    `update eventos
     set churrasco_bebem_cerveja = $1,
         churrasco_precos = $2
     where id = $3`,
    [bebemCerveja, JSON.stringify(precos), eventoId],
  );
}

export async function buscarItemPorNome(
  eventoId: string,
  nome: string,
): Promise<{ id: string; observacao: string | null; tags: string[] } | null> {
  const linhas = await sql<{ id: string; observacao: string | null; tags: unknown }>(
    "select id, observacao, tags from itens where evento_id = $1 and lower(nome) = lower($2)",
    [eventoId, nome],
  );
  const item = linhas[0];
  return item ? { id: item.id, observacao: item.observacao, tags: lerTagsSalvas(item.tags) } : null;
}

export async function buscarItem(eventoId: string, itemId: string) {
  const linhas = await sql<{
    id: string;
    evento_id: string;
    nome: string;
    quantidade: string | null;
    observacao: string | null;
    compra_feita: boolean;
    tags: unknown;
    preco: string | number | null;
  }>(
    "select id, evento_id, nome, quantidade, observacao, compra_feita, tags, preco from itens where id = $1 and evento_id = $2",
    [itemId, eventoId],
  );
  const item = linhas[0];
  return item
    ? {
        id: item.id,
        evento_id: item.evento_id,
        nome: item.nome,
        quantidade: item.quantidade,
        observacao: item.observacao,
        compra_feita: item.compra_feita,
        tags: lerTagsSalvas(item.tags),
        preco: precoDoItem(item.preco),
      }
    : null;
}

export async function buscarTarefa(eventoId: string, tarefaId: string) {
  const linhas = await sql<{ id: string; evento_id: string; titulo: string; feita: boolean }>(
    "select id, evento_id, titulo, feita from tarefas where id = $1 and evento_id = $2",
    [tarefaId, eventoId],
  );
  return linhas[0] ?? null;
}

export async function criarItem(
  eventoId: string,
  nome: string,
  quantidade: string | null,
  observacao: string | null,
  tags: string[] = [],
  preco: number | null = null,
): Promise<void> {
  await sql(
    `insert into itens (id, evento_id, nome, quantidade, observacao, tags, preco)
     values ($1, $2, $3, $4, $5, $6, $7)`,
    [novoId(), eventoId, nome, quantidade, observacao, tagsParaSalvar(tags), preco],
  );
}

export async function atualizarItem(
  itemId: string,
  nome: string,
  quantidade: string | null,
  observacao: string | null,
  tags: string[],
  preco: number | null = null,
): Promise<void> {
  await sql(
    `update itens
     set nome = $1, quantidade = $2, observacao = $3, tags = $4, preco = $5
     where id = $6`,
    [nome, quantidade, observacao, tagsParaSalvar(tags), preco, itemId],
  );
}

export async function removerItem(itemId: string): Promise<void> {
  await sql("delete from itens where id = $1", [itemId]);
}

export async function definirResponsavelItem(
  itemId: string,
  participanteId: string,
  ativo: boolean,
): Promise<void> {
  if (ativo) {
    await sql(
      `insert into item_responsaveis (item_id, participante_id, papel)
       values ($1, $2, 'comprar')
       on conflict do nothing`,
      [itemId, participanteId],
    );
    return;
  }
  await sql(
    `delete from item_responsaveis
     where item_id = $1 and participante_id = $2 and papel = 'comprar'`,
    [itemId, participanteId],
  );
}

export async function marcarItem(itemId: string, feito: boolean): Promise<void> {
  await sql("update itens set compra_feita = $1 where id = $2", [feito, itemId]);
}

export async function contarNotasCompra(eventoId: string): Promise<number> {
  const linhas = await sql<{ total: string | number }>(
    "select count(*) as total from notas_compra where evento_id = $1",
    [eventoId],
  );
  return Number(linhas[0]?.total ?? 0);
}

export async function criarNotaCompra(
  eventoId: string,
  nome: string | null,
  foto: Buffer,
  fotoTipo: string,
  criadoPor: string,
): Promise<void> {
  await sql(
    `insert into notas_compra (id, evento_id, nome, foto, foto_tipo, criado_por)
     values ($1, $2, $3, $4, $5, $6)`,
    [novoId(), eventoId, nome, foto, fotoTipo, criadoPor],
  );
}

export async function buscarNotaCompra(eventoId: string, notaId: string) {
  const linhas = await sql<{ id: string; evento_id: string; criado_por: string | null }>(
    "select id, evento_id, criado_por from notas_compra where id = $1 and evento_id = $2",
    [notaId, eventoId],
  );
  return linhas[0] ?? null;
}

export async function buscarFotoNotaCompra(eventoId: string, notaId: string) {
  const linhas = await sql<{ foto: unknown; foto_tipo: string | null }>(
    "select foto, foto_tipo from notas_compra where id = $1 and evento_id = $2",
    [notaId, eventoId],
  );
  return linhas[0] ?? null;
}

export async function removerNotaCompra(notaId: string): Promise<void> {
  await sql("delete from notas_compra where id = $1", [notaId]);
}

export async function buscarBrincadeira(eventoId: string, brincadeiraId: string) {
  const linhas = await sql<{ id: string; evento_id: string; criado_por: string | null }>(
    "select id, evento_id, criado_por from brincadeiras where id = $1 and evento_id = $2",
    [brincadeiraId, eventoId],
  );
  return linhas[0] ?? null;
}

export async function buscarBrincadeiraPorUrl(eventoId: string, url: string) {
  const linhas = await sql<{ id: string }>(
    "select id from brincadeiras where evento_id = $1 and lower(url) = lower($2)",
    [eventoId, url],
  );
  return linhas[0] ?? null;
}

export async function criarBrincadeira(
  eventoId: string,
  nome: string,
  url: string,
  origem: OrigemBrincadeira,
  criadoPor: string,
): Promise<void> {
  await sql(
    `insert into brincadeiras (id, evento_id, nome, url, origem, criado_por)
     values ($1, $2, $3, $4, $5, $6)`,
    [novoId(), eventoId, nome, url, origem, criadoPor],
  );
}

export async function removerBrincadeira(brincadeiraId: string): Promise<void> {
  await sql("delete from brincadeiras where id = $1", [brincadeiraId]);
}

export async function definirVotoBrincadeira(
  brincadeiraId: string,
  participanteId: string,
  ativo: boolean,
): Promise<void> {
  if (ativo) {
    await sql(
      `insert into brincadeira_votos (brincadeira_id, participante_id)
       values ($1, $2)
       on conflict do nothing`,
      [brincadeiraId, participanteId],
    );
    return;
  }
  await sql(
    `delete from brincadeira_votos
     where brincadeira_id = $1 and participante_id = $2`,
    [brincadeiraId, participanteId],
  );
}

export async function criarTarefa(eventoId: string, titulo: string, prazo: string | null): Promise<void> {
  await sql(`insert into tarefas (id, evento_id, titulo, prazo) values ($1, $2, $3, $4)`, [
    novoId(),
    eventoId,
    titulo,
    prazo,
  ]);
}

export async function atualizarTarefa(tarefaId: string, titulo: string, prazo: string | null): Promise<void> {
  await sql("update tarefas set titulo = $1, prazo = $2 where id = $3", [titulo, prazo, tarefaId]);
}

export async function removerTarefa(tarefaId: string): Promise<void> {
  await sql("delete from tarefas where id = $1", [tarefaId]);
}

export async function definirResponsavelTarefa(
  tarefaId: string,
  participanteId: string,
  ativo: boolean,
): Promise<void> {
  if (ativo) {
    await sql(
      `insert into tarefa_responsaveis (tarefa_id, participante_id)
       values ($1, $2)
       on conflict do nothing`,
      [tarefaId, participanteId],
    );
    return;
  }
  await sql(
    `delete from tarefa_responsaveis
     where tarefa_id = $1 and participante_id = $2`,
    [tarefaId, participanteId],
  );
}

export async function marcarTarefa(tarefaId: string, feita: boolean): Promise<void> {
  await sql("update tarefas set feita = $1 where id = $2", [feita, tarefaId]);
}

export async function idsResponsaveisItem(itemId: string): Promise<string[]> {
  const linhas = await sql<{ participante_id: string }>(
    "select participante_id from item_responsaveis where item_id = $1 and papel = 'comprar'",
    [itemId],
  );
  return linhas.map((linha) => linha.participante_id);
}

export async function idsResponsaveisTarefa(tarefaId: string): Promise<string[]> {
  const linhas = await sql<{ participante_id: string }>(
    "select participante_id from tarefa_responsaveis where tarefa_id = $1",
    [tarefaId],
  );
  return linhas.map((linha) => linha.participante_id);
}

export async function participanteEhResponsavelItem(
  itemId: string,
  participanteId: string,
): Promise<boolean> {
  const linhas = await sql<{ ok: number }>(
    `select 1 as ok
     from item_responsaveis
     where item_id = $1 and participante_id = $2 and papel = 'comprar'`,
    [itemId, participanteId],
  );
  return linhas.length > 0;
}

export async function participanteEhResponsavelTarefa(
  tarefaId: string,
  participanteId: string,
): Promise<boolean> {
  const linhas = await sql<{ ok: number }>(
    `select 1 as ok
     from tarefa_responsaveis
     where tarefa_id = $1 and participante_id = $2`,
    [tarefaId, participanteId],
  );
  return linhas.length > 0;
}
