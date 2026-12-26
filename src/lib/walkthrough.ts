import type { NomeIconeClay } from "@/componentes/icone-clay";
import type { Idioma } from "@/lib/idioma";

export type CenaWalkthrough =
  | "boas-vindas"
  | "entrar"
  | "evento"
  | "presenca"
  | "compras"
  | "tarefas"
  | "pagamento"
  | "combinados"
  | "comecar";

export type PassoWalkthrough = {
  id: string;
  icone: NomeIconeClay;
  titulo: string;
  texto: string;
  como: string[];
  cena: CenaWalkthrough;
};

export const PASSOS_WALKTHROUGH: PassoWalkthrough[] = [
  {
    id: "inicio",
    icone: "festa",
    titulo: "Um evento, um lugar",
    texto:
      "Presença, churrasco, compras, tarefas e brincadeiras ficam juntos. O grupo combina no app, sem espalhar o recado.",
    como: [
      "Abra o app ou o link do evento.",
      "Entre com o telefone.",
      "Veja o que falta e assuma o que puder.",
    ],
    cena: "boas-vindas",
  },
  {
    id: "entrar",
    icone: "entrar",
    titulo: "Entre com o telefone",
    texto: "Não precisa de senha nem de SMS. Quem ainda não tem conta usa Cadastrar, com telefone e nome.",
    como: [
      "Digite o telefone com DDD.",
      "Se já tem conta, toque em Entrar.",
      "Na primeira vez, informe o nome que o grupo vai ver.",
    ],
    cena: "entrar",
  },
  {
    id: "evento",
    icone: "compartilhar",
    titulo: "Crie o evento e chame o grupo",
    texto:
      "Depois de entrar, toque em Criar evento. O nome vem primeiro. Data, horário e local são opcionais. Você pode criar agora ou escolher o que o evento vai ter. Quem cria vira o organizador.",
    como: [
      "Dê um nome, como Churrasco de domingo.",
      "Em Compartilhar, copie o link e mande no grupo.",
      "Quem organiza escreve as regras no aviso do topo.",
    ],
    cena: "evento",
  },
  {
    id: "presenca",
    icone: "pessoas",
    titulo: "Confirme quem vai",
    texto:
      "No link, a pessoa entra e confirma presença. A lista mostra só os nomes. O telefone de outra pessoa não aparece.",
    como: [
      "Toque em Entrar no evento.",
      "Em Minha participação, diga se é criança, se não come carne e se leva acompanhante.",
      "Se não for mais, use Não vou mais.",
    ],
    cena: "presenca",
  },
  {
    id: "compras",
    icone: "compras",
    titulo: "Compras e churrasco",
    texto:
      "O cálculo usa a lista: adulto, criança, quem não come carne e acompanhante. O total soma os itens de compra com a tag Churrasco. Quem confirmou pega um item com Eu compro.",
    como: [
      "Quem organiza cadastra o que falta comprar, com quantidade e preço quando quiser.",
      "Um toque em Eu compro coloca o seu nome.",
      "Em Compras, marque a tag Churrasco nos itens dessa conta e guarde a foto da nota.",
    ],
    cena: "compras",
  },
  {
    id: "tarefas",
    icone: "tarefas",
    titulo: "Tarefas com dono",
    texto: "Buscar gelo, montar a mesa ou separar o que chegou entra como tarefa. Quem confirmou assume com Eu faço.",
    como: [
      "Quem organiza adiciona a tarefa e pode colocar um prazo.",
      "Toque em Eu faço para ficar com ela.",
      "O topo mostra o que ainda está sem ninguém.",
    ],
    cena: "tarefas",
  },
  {
    id: "pagamento",
    icone: "pagamento",
    titulo: "Valor, caixa e Pix",
    texto: "Quem organiza define o valor por pessoa, cadastra a chave Pix e marca quem já pagou.",
    como: [
      "Copie a chave Pix na tela de pessoas.",
      "Só quem organiza vê o caixa, o que já gastou e quem já pagou.",
      "Marcar pago já registra o valor por pessoa. Toque no selo Pago para colocar o valor real, se a pessoa pagou a mais ou a menos.",
      "O caixa soma o valor real de cada pagamento e tira as compras já feitas.",
      "Quem está isento fica de fora do caixa.",
    ],
    cena: "pagamento",
  },
  {
    id: "combinados",
    icone: "brincadeiras",
    titulo: "Brincadeiras e avisos",
    texto: "Quem confirmou cola um link e vota no que o grupo quer lembrar de fazer. O sino mostra o que mudou.",
    como: [
      "Cole o link do YouTube, Instagram ou outro lugar.",
      "Toque em Quero essa para votar.",
      "Copie o resumo para mandar no grupo.",
    ],
    cena: "combinados",
  },
  {
    id: "comecar",
    icone: "festa",
    titulo: "Pode começar",
    texto: "Entre com o telefone, abra o evento e combine com o grupo. Se quiser rever, Como funciona continua na entrada.",
    como: [
      "Convidado: confirme presença e assuma o que puder.",
      "Organizador: monte as listas e acompanhe o que falta.",
      "O telefone de outra pessoa continua oculto.",
    ],
    cena: "comecar",
  },
];

const PASSOS_WALKTHROUGH_EN: PassoWalkthrough[] = [
  {
    id: "inicio",
    icone: "festa",
    titulo: "One event, one place",
    texto:
      "Attendance, barbecue, shopping, tasks and games stay together. The group plans in the app, without spreading the message around.",
    como: [
      "Open the app or the event link.",
      "Sign in with your phone.",
      "See what is missing and take what you can.",
    ],
    cena: "boas-vindas",
  },
  {
    id: "entrar",
    icone: "entrar",
    titulo: "Sign in with your phone",
    texto: "No password and no SMS. Whoever does not have an account yet uses Create account, with phone and name.",
    como: [
      "Type the phone with the area code.",
      "If you already have an account, tap Sign in.",
      "The first time, enter the name the group will see.",
    ],
    cena: "entrar",
  },
  {
    id: "evento",
    icone: "compartilhar",
    titulo: "Create the event and call the group",
    texto:
      "After signing in, tap Create event. The name comes first. Date, time and place are optional. You can create now or choose what the event will have. Whoever creates it becomes the organizer.",
    como: [
      "Give it a name, like Sunday barbecue.",
      "In Share, copy the link and send it to the group.",
      "The organizer writes the rules in the notice at the top.",
    ],
    cena: "evento",
  },
  {
    id: "presenca",
    icone: "pessoas",
    titulo: "Confirm who is coming",
    texto:
      "On the link, the person signs in and confirms attendance. The list shows only the names. Another person's phone does not appear.",
    como: [
      "Tap Join the event.",
      "In My part, say if you are a child, if you do not eat meat and if you are bringing a guest.",
      "If you are not coming, use I am not coming.",
    ],
    cena: "presenca",
  },
  {
    id: "compras",
    icone: "compras",
    titulo: "Shopping and barbecue",
    texto:
      "The calculation uses the list: adult, child, who does not eat meat and guests. The total adds shopping items with the Barbecue tag. Whoever confirmed takes an item with I'll buy.",
    como: [
      "The organizer adds what still needs buying, with quantity and price when they want.",
      "One tap on I'll buy puts your name on it.",
      "In Shopping, mark the Barbecue tag on those items and save the receipt photo.",
    ],
    cena: "compras",
  },
  {
    id: "tarefas",
    icone: "tarefas",
    titulo: "Tasks with an owner",
    texto: "Picking up ice, setting the table or sorting what arrived goes in as a task. Whoever confirmed takes it with I'll do it.",
    como: [
      "The organizer adds the task and can set a due date.",
      "Tap I'll do it to take it.",
      "The top shows what is still with nobody.",
    ],
    cena: "tarefas",
  },
  {
    id: "pagamento",
    icone: "pagamento",
    titulo: "Amount, cash box and Pix",
    texto: "The organizer sets the amount per person, saves the Pix key and marks who already paid.",
    como: [
      "Copy the Pix key on the people screen.",
      "Only the organizer sees the cash box, what was already spent and who already paid.",
      "Mark paid already records the amount per person. Tap the Paid badge to enter the real amount if the person paid more or less.",
      "The cash box adds the real amount of each payment and subtracts the purchases already made.",
      "An exempt person stays out of the cash box.",
    ],
    cena: "pagamento",
  },
  {
    id: "combinados",
    icone: "brincadeiras",
    titulo: "Games and notices",
    texto: "Whoever confirmed pastes a link and votes on what the group wants to remember to play. The bell shows what changed.",
    como: [
      "Paste a YouTube, Instagram or other link.",
      "Tap I want this to vote.",
      "Copy the summary to send to the group.",
    ],
    cena: "combinados",
  },
  {
    id: "comecar",
    icone: "festa",
    titulo: "You can start",
    texto: "Sign in with your phone, open the event and plan with the group. If you want to review, How it works stays on the entrance.",
    como: [
      "Guest: confirm attendance and take what you can.",
      "Organizer: set up the lists and follow what is missing.",
      "Another person's phone stays hidden.",
    ],
    cena: "comecar",
  },
];

export function passosWalkthrough(idioma: Idioma): PassoWalkthrough[] {
  return idioma === "en" ? PASSOS_WALKTHROUGH_EN : PASSOS_WALKTHROUGH;
}

export function indiceDoPasso(id: string | null | undefined): number {
  if (!id) return 0;
  const indice = PASSOS_WALKTHROUGH.findIndex((passo) => passo.id === id);
  return indice >= 0 ? indice : 0;
}

const CHAVE_WALKTHROUGH = "organiza-walkthrough-visto";

export function walkthroughVisto(): boolean {
  try {
    return window.localStorage.getItem(CHAVE_WALKTHROUGH) === "1";
  } catch {
    return true;
  }
}

export function marcarWalkthroughVisto() {
  try {
    window.localStorage.setItem(CHAVE_WALKTHROUGH, "1");
  } catch {
    /* O walkthrough continua disponível pelo atalho. */
  }
}

export function destinoWalkthrough(voltar?: string | null): string {
  if (voltar && voltar.startsWith("/") && !voltar.startsWith("//") && !voltar.startsWith("/conhecer")) {
    return voltar;
  }
  return "/";
}

export function hrefWalkthrough(voltar?: string | null): string {
  const destino = destinoWalkthrough(voltar);
  return destino === "/" ? "/conhecer" : `/conhecer?voltar=${encodeURIComponent(destino)}`;
}
