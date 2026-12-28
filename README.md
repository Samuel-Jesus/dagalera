# DaGalera Eventos

App web para organizar um evento num lugar só: quem vai, quanto comprar para o churrasco, o que falta comprar, quais tarefas estão abertas, quem já pagou e quais brincadeiras o grupo quer lembrar de fazer.

Cada pessoa entra com o telefone. Quem ainda não tem conta se cadastra com telefone e nome. Depois de entrar, dá para ver os eventos e criar um novo. Quem cria o evento vira o organizador e pode colocar outras pessoas para organizar também. O link do evento é o que se compartilha com o grupo.

## O que o app faz

**Presença.** Quem abre o link confirma presença e vê os nomes de quem vai. A pessoa pode corrigir o próprio nome, informar se é criança, se não come carne e quantos acompanhantes vêm, e sair da lista se não for mais. Quem organiza pode adicionar alguém pelo nome, com telefone se houver, colocar outra pessoa para organizar, marcar quem está isento e tirar alguém da lista. Quem foi adicionada com telefone confirma o nick ao entrar. As listas mostram nomes; o telefone de outra pessoa fica oculto.

**Churrasco.** A conta usa a lista de presença: adulto, criança, quem não come carne e acompanhante. Se a lista de compras estiver vazia, o bloco mostra as quantidades sugeridas e quem organiza pode colocá-las na lista, com preço e a tag Churrasco. Se a lista já tiver itens, o cálculo não mexe no que está organizado. O total soma preço e quantidade dos itens com a tag Churrasco. Qualquer item com essa tag entra na conta. O organizador ajusta a porcentagem de cerveja. A quantidade de pessoas vem da lista de presença.

**Compras e tarefas.** O organizador cadastra, edita e remove itens e tarefas. A tarefa pode ter prazo. Quantidade e preço do item são opcionais. Com quantidade, o total da linha é preço × quantidade. Quem confirmou pode se colocar para comprar ou fazer, com um toque. Organizar ou separar o que chegou entra como tarefa. O organizador também pode colocar ou tirar outra pessoa. Um item ou uma tarefa pode ter várias pessoas. O topo do evento mostra o que ainda está sem responsável.

**Pagamento.** O organizador define o valor por pessoa, cadastra a chave Pix e marca quem já pagou. Quem confirmou vê o valor e pode copiar a chave. Só quem organiza vê o caixa (total, o arrecadado e o que falta) e quem já pagou. Quem está isento fica de fora dessa conta.

**Brincadeiras.** Quem confirmou cola um link do YouTube, Instagram ou outro lugar e vota nas que o grupo quer lembrar de fazer. A mais votada aparece para lembrar de fazer. Quem colocou o link, ou o organizador, pode removê-la.

**Regras e resumo.** O organizador escreve as regras do evento num editor rico; quem confirmou lê o aviso no topo. Quem confirmou também pode copiar um resumo para colar no grupo, com pessoas, compras, totais, valor por pessoa e as brincadeiras mais votadas, sem telefone.

**Notificações.** O sino do evento mostra o que mudou: compra, tarefa, pagamento, presença e combinados. A home também mostra quantas notificações novas cada evento tem. Quem organiza abre **Mensagens**, liga o WhatsApp, escolhe o tom e dispara cobranças e lembretes. O histórico guarda cada envio, sem telefone. Cada pessoa pode recusar o WhatsApp e depois voltar a receber.

**Status.** O evento começa em Planejando. Quem organiza marca Acontecendo, encerra, cancela ou reabre. Encerrado ou cancelado, o grupo só consulta. Quem organiza também pode deletar o evento, com confirmação.

## Como usar

Abra `/` para entrar com o telefone. **Como funciona** abre o walkthrough em `/conhecer`, com as funcionalidades e o jeito de usar cada parte. Depois de entrar, a home mostra seus eventos e o botão **Criar evento**. O link `/e/[id]` é o que o grupo abre para confirmar presença e ver o evento.

Quem organiza monta o evento, pode chamar outra pessoa para organizar junto, compartilha o link, acompanha o que ainda falta cobrir e marca pagamentos. O convidado confirma presença, vê o evento e, se quiser, assume uma compra ou uma tarefa.

## Visual

O estilo é claymorphism no estilo 1st-Pouf, com ícones Font Awesome. O uso continua simples: poucos campos, textos curtos e fluxo rápido no celular.

## Desenvolvimento

```bash
npm install
npm run dev
```

O servidor local sobe em `http://127.0.0.1:3000`. Sem `DATABASE_URL`, usa PGlite em `.pglite/`. Com `.env` preenchido a partir de `.env.example`, o app e as migrações usam o Postgres do Neon.

```bash
npm run build
npm start
```
