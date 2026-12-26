import type { Idioma } from "@/lib/idioma";

const FIXOS: Record<string, string> = {
  "A data, o horário ou o local do evento mudou.": "The event date, time or place changed.",
  "As regras do evento foram atualizadas.": "The event rules were updated.",
  "As carnes e bebidas sugeridas entraram na lista de compras.":
    "The suggested meat and drinks were added to the shopping list.",
  "O valor por pessoa foi tirado.": "The amount per person was removed.",
  "A chave Pix do evento foi tirada.": "The event Pix key was removed.",
  "A chave Pix do evento foi atualizada.": "The event Pix key was updated.",
  "Você agora organiza o evento.": "You now organize the event.",
  "Você não organiza mais o evento.": "You no longer organize the event.",
  "Você ficou isento do valor.": "You were exempted from the amount.",
  "O isento foi tirado.": "The exemption was removed.",
  "Seu pagamento foi marcado.": "Your payment was marked.",
  "Seu pagamento foi desmarcado.": "Your payment was unmarked.",
  "O valor do seu pagamento foi atualizado.": "The amount of your payment was updated.",
  "Você entrou na lista do evento.": "You joined the event list.",
  "O evento está acontecendo.": "The event is happening.",
  "O evento foi encerrado.": "The event was finished.",
  "O evento foi cancelado.": "The event was cancelled.",
  "O evento voltou para planejamento.": "The event went back to planning.",
};

const PADROES: { re: RegExp; en: (partes: RegExpMatchArray) => string }[] = [
  { re: /^Nova tarefa: (.+)\.$/, en: (m) => `New task: ${m[1]}.` },
  { re: /^Novo item para comprar: (.+)\.$/, en: (m) => `New item to buy: ${m[1]}.` },
  { re: /^(.+) entrou na lista\.$/, en: (m) => `${m[1]} joined the list.` },
  { re: /^(.+) saiu da lista\.$/, en: (m) => `${m[1]} left the list.` },
  { re: /^O valor por pessoa agora é (.+)\.$/, en: (m) => `The amount per person is now ${m[1]}.` },
  { re: /^(.+) guardou a nota de (.+)\.$/, en: (m) => `${m[1]} saved the receipt from ${m[2]}.` },
  { re: /^(.+) guardou a nota das compras\.$/, en: (m) => `${m[1]} saved the shopping receipt.` },
  { re: /^Você ficou com a tarefa (.+)\.$/, en: (m) => `You took the task ${m[1]}.` },
  { re: /^(.+) ficou com a tarefa (.+)\.$/, en: (m) => `${m[1]} took the task ${m[2]}.` },
  { re: /^Você saiu da tarefa (.+)\.$/, en: (m) => `You left the task ${m[1]}.` },
  { re: /^(.+) saiu da tarefa (.+)\.$/, en: (m) => `${m[1]} left the task ${m[2]}.` },
  { re: /^Você ficou com a compra de (.+)\.$/, en: (m) => `You took the purchase of ${m[1]}.` },
  { re: /^(.+) vai comprar (.+)\.$/, en: (m) => `${m[1]} will buy ${m[2]}.` },
  { re: /^Você saiu da compra de (.+)\.$/, en: (m) => `You left the purchase of ${m[1]}.` },
  { re: /^(.+) não vai mais comprar (.+)\.$/, en: (m) => `${m[1]} will no longer buy ${m[2]}.` },
  { re: /^A compra de (.+) foi marcada como feita\.$/, en: (m) => `The purchase of ${m[1]} was marked as done.` },
  { re: /^A compra de (.+) foi reaberta\.$/, en: (m) => `The purchase of ${m[1]} was reopened.` },
  { re: /^A tarefa (.+) foi marcada como feita\.$/, en: (m) => `The task ${m[1]} was marked as done.` },
  { re: /^A tarefa (.+) foi reaberta\.$/, en: (m) => `The task ${m[1]} was reopened.` },
];

const ACOES_DA_PESSOA = [
  " não vai mais comprar ",
  " guardou a nota das compras.",
  " guardou a nota de ",
  " ficou com a tarefa ",
  " saiu da tarefa ",
  " ficou com a compra de ",
  " saiu da compra de ",
  " entrou na lista.",
  " saiu da lista.",
  " vai comprar ",
  " will no longer buy ",
  " saved the shopping receipt.",
  " saved the receipt from ",
  " took the task ",
  " left the task ",
  " took the purchase of ",
  " left the purchase of ",
  " joined the list.",
  " left the list.",
  " will buy ",
];

export function traduzirNotificacao(texto: string, idioma: Idioma): string {
  if (idioma !== "en") return texto;
  if (FIXOS[texto]) return FIXOS[texto];
  for (const padrao of PADROES) {
    const partes = texto.match(padrao.re);
    if (partes) return padrao.en(partes);
  }
  return texto;
}

export function partesNotificacao(texto: string): { pessoa: string | null; mensagem: string } {
  for (const acao of ACOES_DA_PESSOA) {
    const indice = texto.indexOf(acao);
    if (indice > 0) {
      return { pessoa: texto.slice(0, indice), mensagem: texto.slice(indice + 1) };
    }
  }
  if (texto.startsWith("Você ")) return { pessoa: "Você", mensagem: texto.slice(5) };
  if (texto.startsWith("You ")) return { pessoa: "You", mensagem: texto.slice(4) };
  return { pessoa: null, mensagem: texto };
}
