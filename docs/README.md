# Documentação

App para organizar eventos. Cada evento reúne presença, cálculo do churrasco, itens de compra, tarefas e brincadeiras. O uso precisa ser simples no celular: confirmar presença, ver o que falta comprar, assumir uma responsabilidade e votar nas brincadeiras sem esforço.

## Índice

| Documento | Conteúdo |
| --- | --- |
| [Visão do produto](./visao.md) | Problema, público, escopo e princípios |
| [Requisitos](./requisitos.md) | Requisitos funcionais, não funcionais e critérios de aceite |
| [Stacks](./stacks.md) | Tecnologias, dados, APIs e ambiente |
| [Design](./design.md) | Claymorphism no estilo 1st-Pouf, ícones Font Awesome, cores, tipografia e componentes |
| [UX](./ux.md) | Fluxos, textos, estados da tela e regras de uso agradável |

## Como ler

1. Comece pela [visão](./visao.md) para entender o produto.
2. Use [UX](./ux.md) como referência de qualquer tela nova ou ajuste visual.
3. Confira [requisitos](./requisitos.md) antes de implementar.
4. Siga [design](./design.md) e [stacks](./stacks.md) na hora de construir.

## Estado atual

O app já entra com telefone e deixa escolher português ou inglês neste aparelho, com o padrão em português. Também cria vários eventos com data, horário e local, confirma presença, calcula o churrasco pela lista, cadastra, edita e remove compras e tarefas, com prazo opcional na tarefa, permite assumir responsabilidades e deixa quem organiza colocar outra pessoa. Quem confirmou pode sair da lista, copiar o resumo para o grupo, colar links de brincadeira e votar. O topo mostra o que ainda falta cobrir. Quem organiza pode corrigir o nome do evento, escrever as regras num editor rico, adicionar pessoa com nome e telefone opcional, colocar outra pessoa para organizar, marcar quem está isento, tirar alguém da lista, definir o valor por pessoa, ver o caixa com o já gastou e o que ainda tem, cadastrar a chave Pix, marcar quem já pagou e colocar o valor real de cada pagamento. Quem foi adicionada com telefone confirma o nick ao entrar. Quantidade e preço do item são opcionais. O organizador pode marcar o item com tags, como Churrasco. Quem confirmou pode guardar a foto da nota do que foi comprado na tela de compras. O churrasco sugere as quantidades e soma o total pelos itens da lista com a tag Churrasco. Sem conta, a pessoa cadastra telefone e nome. Criar evento vem depois de entrar, em etapas, com um modo rápido. O evento mostra só as partes escolhidas. O sino do evento mostra o que mudou e ainda não foi lido. Cada evento tem status Planejando, Acontecendo, Finalizado ou Cancelado. Quem organiza pode encerrar, cancelar, reabrir ou deletar o evento. Quem organiza também pode ligar o WhatsApp do evento, escolher o tom e disparar cada mensagem pela Evolution API. O histórico guarda cada envio. Cada pessoa pode recusar o WhatsApp e depois voltar a receber.

Quem abre o app também pode ver o walkthrough em `/conhecer`, com o que o app faz e como usar cada parte. A entrada, a home e o link do evento levam a esse caminho.

O DaGalera também pode ser instalado na tela inicial deste aparelho. A entrada, a home, o link do evento e a gaveta Mais mostram **Instalar o app**. No iPhone, a pessoa usa Compartilhar e Adicionar à Tela de Início.

A primeira abertura da home e do evento mostra carregamento só enquanto os dados ainda não chegaram. Com a resposta pronta, a home e o início do evento aparecem direto.

Campos têm rótulo, erros e sucesso são anunciados, o foco aparece no teclado e as ações da lista dizem de qual item, tarefa ou pessoa se trata. A gaveta leva o foco e devolve ao fechar.

Quem confirmou pode ligar as notificações push em Você. O aviso que entra no sino também chega no aparelho, com o app fechado ou em segundo plano. O pedido de permissão só aparece quando a pessoa liga. No iPhone, o push pede o app na tela inicial.

A pessoa guarda as bebidas habituais no perfil, pela home ou por Você. O evento começa com essas bebidas e cada um ajusta só aquela festa. O churrasco usa essas marcas. Quem organiza marca as bebidas da pessoa sem telefone.
