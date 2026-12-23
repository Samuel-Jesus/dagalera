# Organiza Eventos

App para organizar eventos com data, local, presença, cálculo de churrasco, itens de compra, tarefas e brincadeiras.

Cada pessoa entra com o telefone. Quem ainda não tem conta se cadastra com telefone e nome. Não há senha nem código por SMS. O telefone brasileiro identifica a pessoa. Depois de entrar, dá para ver os eventos e criar um novo. Quem cria o evento vira o organizador.

Quem confirmou vê os nomes, quanto comprar para o churrasco, o que falta comprar, o que falta organizar, as tarefas abertas e as brincadeiras. O topo mostra o que ainda está sem responsável. A conta do churrasco usa a lista de presença e mostra quantidade, preço aproximado das bebidas e o total. O organizador pode ajustar pessoas e preços, corrigir o nome do evento, tirar alguém da lista, definir o valor por pessoa e marcar quem já pagou. A pessoa pode se colocar como responsável. O organizador também pode colocar outra pessoa. Um item ou uma tarefa pode ter várias pessoas. Quantidade do item é opcional. Quem confirmou pode colar um link de brincadeira do YouTube, Instagram ou outro lugar e votar nas que o grupo quer lembrar de fazer. O resumo do grupo inclui as brincadeiras mais votadas.

Só o organizador cria itens e tarefas. Telefones de outras pessoas não aparecem nas listas.

O visual do app é claymorphism no estilo 1st-Pouf, com ícones Font Awesome. O uso precisa continuar simples: poucos campos, textos curtos e fluxo rápido no celular.

Abra `/` para entrar com o telefone. O link `/e/[id]` é o que se compartilha com o grupo.

## Documentação

Tudo está em Markdown na pasta [`docs/`](./docs/README.md):

- [Visão do produto](./docs/visao.md)
- [Requisitos](./docs/requisitos.md)
- [Stacks](./docs/stacks.md)
- [Design](./docs/design.md)
- [UX](./docs/ux.md)

## Desenvolvimento

```bash
npm install
npm run dev
```

O servidor local usa PGlite em `.pglite/`. Em produção, declare o Postgres com `cursor-app.json` e use `DATABASE_URL`.

```bash
npm run build
```
