# Visão do produto

## Problema

Organizar um evento costuma se espalhar em conversas: quem vai, o que falta comprar, quem separa as coisas e quais tarefas ainda estão abertas. Sem um lugar único, item some, tarefa fica sem dono e o grupo não sabe o que já está coberto.

## Solução

Um app web para vários eventos. Cada evento tem:

- data, horário e local;
- status: Planejando, Acontecendo, Finalizado ou Cancelado;
- lista de presença;
- cálculo do churrasco, com quantidades sugeridas e total pelos itens da lista de compras;
- itens para compra;
- fotos das notas do que foi comprado;
- tarefas a fazer;
- brincadeiras com link do YouTube, Instagram ou outro lugar;
- valor por pessoa e chave Pix para o grupo; caixa com a soma, o já gastou e o que ainda tem, visíveis para quem organiza;
- chave Pix do evento para copiar na hora de pagar;
- resumo para colar no grupo;
- notificações do que mudou no evento, no sino e, se a pessoa ligar, no push deste aparelho.

Quem cria o evento vira organizador, pelo mesmo telefone da entrada. Quem organiza pode encerrar, cancelar, reabrir ou deletar o evento. Quem organiza pode colocar outra pessoa com telefone para organizar o mesmo evento. Quem organiza cadastra itens e tarefas e pode colocar outras pessoas como responsáveis. Quem confirmou presença vê o que falta e também pode se colocar como responsável. Um item de compra tem gente para **comprar**. Organizar, separar ou fazer qualquer combinado do evento fica nas **tarefas**. Uma tarefa pode ter uma ou mais pessoas responsáveis. Quantidade e preço do item são opcionais. Quem confirmou também pode colar um link de brincadeira e votar nas que o grupo quer lembrar de fazer.

A entrada continua simples: o telefone, sem senha e sem SMS. Quem ainda não tem conta se cadastra com telefone e nome. Criar evento vem depois de entrar.

## Público

- **Organizador:** cria o evento com o próprio telefone, adiciona pessoa pelo nome, com telefone se houver, coloca outra pessoa para organizar, cadastra itens e tarefas, coloca responsáveis, define o valor por pessoa, marca quem já pagou, coloca o valor real de cada pagamento ou marca isento e acompanha o que ainda está sem ninguém. Um evento pode ter mais de uma pessoa organizando.
- **Convidado:** confirma presença, vê o evento, pega para si uma compra ou uma tarefa, e pode colocar e votar em brincadeiras.

## Objetivo de uso

No celular, a pessoa deve conseguir:

1. Abrir o app, o ícone da tela inicial ou o link do evento.
2. Entrar com o telefone. Quem ainda não tem conta se cadastra com telefone e nome.
3. Ver quem vai, quanto comprar para o churrasco, o que falta comprar, quais tarefas estão abertas e quais brincadeiras o grupo quer fazer.
4. Assumir um item ou uma tarefa com um toque.
5. Colar um link de brincadeira e votar nas favoritas.

O organizador deve conseguir montar o evento sem planilha, colocar alguém em um item quando precisar e ver, de relance, o que ainda não tem responsável.

## Princípios

1. **Um evento, um lugar.** Presença, churrasco, compras, tarefas e brincadeiras ficam juntos.
2. **Poucos passos.** Confirmar presença e pegar uma responsabilidade precisam ser óbvios.
3. **Linguagem de evento, não de sistema.** Textos curtos e diretos. O português é o padrão. A pessoa escolhe inglês neste aparelho.
4. **Celular primeiro.** Listas legíveis e botões grandes.
5. **Privacidade visível.** Telefones de outras pessoas não aparecem.
6. **Visual forte, uso leve.** O estilo é claymorphism, com ícones Font Awesome; a interação continua simples.
7. **Responsabilidade visível.** Item ou tarefa sem ninguém aparece como pendente.

## Escopo

Inclui:

- Vários eventos, cada um com link e listas próprias.
- Data, horário e local do evento, visíveis no link.
- Entrar com telefone brasileiro. Quem ainda não tem conta se cadastra com telefone e nome.
- Ver os próprios eventos e criar evento depois de entrar, em etapas, com modo rápido.
- Mostrar no evento só as partes escolhidas, como pessoas, compras, tarefas, brincadeiras e churrasco.
- Sair da lista quando a pessoa não vai mais.
- Copiar um resumo do evento para o grupo.
- Quem cria o evento vira organizador, com o mesmo telefone da entrada.
- Organizador colocar outra pessoa com telefone para organizar o mesmo evento.
- Organizador criar, editar e remover itens de compra e tarefas.
- Item de compra com nome obrigatório, e quantidade e preço opcionais.
- Item de compra com responsáveis por comprar.
- Quem confirmou fotografa a nota da compra com a câmera e guarda no bloco da tela de compras.
- Tarefa com um ou mais responsáveis. Organizar ou separar o que chegou entra como tarefa. O organizador pode colocar um prazo.
- Pessoa confirmada se candidatar a um item ou tarefa.
- Organizador colocar ou tirar outra pessoa de uma responsabilidade.
- Várias pessoas no mesmo item ou na mesma tarefa.
- Mostrar o que ainda está sem responsável.
- Calcular as compras do churrasco pela lista de presença, com adulto, criança, quem não come carne, acompanhante e bebidas. A pessoa guarda as bebidas no perfil e no evento. O total soma preço e quantidade dos itens da lista de compras com a tag Churrasco.
- Organizador ajustar a porcentagem de cerveja do churrasco, e o preço de cada item. A quantidade de pessoas vem da lista de presença.
- Organizador informar ou corrigir data, horário e local.
- Organizador corrigir o nome do evento e tirar alguém da lista.
- Organizador escrever as regras e como será o evento. Quem confirmou lê esse aviso no topo.
- Organizador adicionar pessoa pelo nome. O telefone é opcional. Com telefone, a pessoa confirma o nick ao entrar.
- Organizador definir o valor por pessoa, cadastrar a chave Pix, marcar quem já pagou, colocar o valor real de cada pagamento e marcar quem está isento. O caixa mostra o arrecadado, o já gastou nas compras feitas e o que ainda tem no caixa.
- Quem confirmou cadastrar brincadeira com link, ver se veio do YouTube, Instagram ou outro lugar, e votar para lembrar de fazer.
- Quem confirmou vê, no sino do evento, o que mudou: compra, tarefa, pagamento, presença e combinados. O push, quando a pessoa liga em Você, leva o mesmo aviso ao aparelho.
- Quem organiza pode ligar o WhatsApp do evento, escolher o tom e disparar cobranças e lembretes pela Evolution API.
- O evento guarda o histórico dos envios. Cada pessoa pode recusar o WhatsApp e depois voltar a receber.
- Qualquer pessoa vê, no walkthrough, o que o app faz e como usar cada parte.
- Qualquer pessoa pode instalar o app na tela inicial deste aparelho.

Fica de fora, por enquanto:

- Senha, SMS, e-mail ou login social.
- Cobrança automática ou vaquinha no app. O pagamento registra o valor por pessoa, o valor real de cada pagamento, a chave Pix para copiar e quem já pagou.
- Chat, mapa ou cardápio.
- App nativo nas lojas.
- Convidado criar item ou tarefa.

## Sucesso

O produto está bom quando o convidado confirma presença sem ajuda, entende o que ainda falta no evento e consegue assumir uma compra ou uma tarefa sem perguntar no grupo. O organizador consegue ver o que ainda está descoberto e quanto comprar para o churrasco, com o total aproximado. O grupo também consegue guardar links de brincadeira e ver quais tiveram mais votos.
