import type { DadosBebidas } from "@/lib/bebidas";
import type { OrigemBrincadeira } from "@/lib/brincadeiras";
import type { PlanoChurrasco } from "@/lib/churrasco";
import type { PerfilPresenca } from "@/lib/presenca";
import type { StatusEvento } from "@/lib/status-evento";

export type PessoaPublica = {
  id: string;
  nome: string;
};

export type PresencaPublica = PessoaPublica & {
  perfil: PerfilPresenca;
  comeCarne: boolean;
  acompanhantesAdultos: number;
  acompanhantesCriancas: number;
  acompanhantesSemCarne: number;
  pago: boolean;
  valorPago: number | null;
  isento: boolean;
  nomeConfirmado: boolean;
  organizador: boolean;
  temTelefone: boolean;
  whatsappRecusado: boolean;
  bebidas?: DadosBebidas;
};

export type ItemPublico = {
  id: string;
  nome: string;
  quantidade: string | null;
  preco: number | null;
  observacao: string | null;
  tags: string[];
  compraFeita: boolean;
  compradores: PessoaPublica[];
};

export type TarefaPublica = {
  id: string;
  titulo: string;
  feita: boolean;
  prazo: string | null;
  responsaveis: PessoaPublica[];
};

export type NotaCompraPublica = {
  id: string;
  nome: string | null;
  criadaPor: PessoaPublica | null;
  criadoEm: string;
};

export type BrincadeiraPublica = {
  id: string;
  nome: string;
  url: string;
  origem: OrigemBrincadeira;
  criadaPor: PessoaPublica | null;
  votos: number;
  euVotei: boolean;
  votantes: PessoaPublica[];
};

export type DestinoNotificacao =
  | "inicio"
  | "pessoas"
  | "compras"
  | "tarefas"
  | "eu"
  | "brincadeiras"
  | "ajustes";

export type NotificacaoPublica = {
  id: string;
  texto: string;
  destino: DestinoNotificacao;
  lida: boolean;
  criadoEm: string;
};

export type EnvioWhatsappPublico = {
  id: string;
  tipo: string;
  mensagem: string;
  destinatario: string;
  enviada: boolean;
  criadoEm: string;
};

export type EventoResumo = {
  id: string;
  nome: string;
  data: string | null;
  hora: string | null;
  local: string | null;
  status: StatusEvento;
  naoLidas: number;
  faltaPagar: number | null;
  areaPessoas: boolean;
};

export type EventoAberto = {
  autenticado: true;
  organizador: boolean;
  eu: PresencaPublica;
  evento: EventoResumo;
  aviso: string;
  notificacoes: NotificacaoPublica[];
  participantes: PresencaPublica[];
  itens: ItemPublico[];
  notas: NotaCompraPublica[];
  tarefas: TarefaPublica[];
  brincadeiras: BrincadeiraPublica[];
  churrasco: PlanoChurrasco;
  pagamento: {
    custoPorPessoa: number | null;
    chavePix: string | null;
  };
  whatsapp: {
    ativo: boolean;
    tom: "rustico" | "brincadeira" | "cordial";
  } | null;
  areas: {
    pessoas: boolean;
    compras: boolean;
    tarefas: boolean;
    brincadeiras: boolean;
    churrasco: boolean;
  };
};

export type EventoFechado = {
  autenticado: false;
  evento: EventoResumo;
  nome: string | null;
};
