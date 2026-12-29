# Requisitos

Prioridade:

- **P0:** obrigatório para o uso básico.
- **P1:** importante para o uso ficar simples e agradável.
- **P2:** melhoria posterior.

Status:

- **Feito:** já existe no app.
- **Parcial:** existe, mas ainda não atende o critério de UX ou o novo escopo.
- **Planejado:** ainda não implementado.
- **Pendente de verificação pelo usuário:** o texto já está escrito e ainda precisa da conferência da pessoa.

## Papéis

- **Organizador:** cria o evento, os itens de compra e as tarefas. Pode haver mais de uma pessoa organizando o mesmo evento.
- **Convidado confirmado:** entra com o telefone, vê o evento e pode assumir responsabilidades.
- **Visitante:** abre o app ou o link e só vê a entrada. Listas internas pedem presença confirmada.

## Requisitos funcionais

### RF-01 — Entrar com telefone

**Prioridade:** P0  
**Status:** Feito

A entrada pede só o telefone. Se o número já tem conta, a pessoa entra. Se ainda não tem, usa Cadastrar, com telefone e nome. A home mostra essa entrada. Criar evento só aparece depois.

**Aceite:**

- Sem sessão, `/` mostra Entrar, sem pedir para criar evento.
- Na entrada, só o telefone é obrigatório.
- Cadastrar pede telefone e nome.
- Número sem conta não entra e pede o cadastro.
- Depois de entrar ou cadastrar, a pessoa vê seus eventos.
- No link do evento, quem já entrou confirma presença sem repetir o telefone.
- O telefone não aparece para os outros.

### RF-43 — Ver o walkthrough do app

**Prioridade:** P1  
**Status:** Feito

Qualquer pessoa abre `/conhecer` e vê o que o app faz e como usar cada parte. A entrada, a home e o link do evento levam a esse caminho. O walkthrough não pede telefone.

**Aceite:**

- `/conhecer` abre sem sessão.
- Cada passo mostra a funcionalidade, um exemplo e como usar.
- Dá para avançar, voltar, saltar pelo progresso ou pular para entrar.
- No último passo, quem não entrou vê Entrar. Quem já entrou vê Ver seus eventos. Quem veio do evento volta ao evento.
- A home abre direto, sem mostrar o walkthrough sozinha.
- A entrada, a home e o menu Mais mostram Como funciona.
- Textos no idioma escolhido neste aparelho, no mesmo visual clay do app. O português é o padrão.

### RF-02 — Aceitar telefone brasileiro em formatos comuns

**Prioridade:** P0  
**Status:** Feito

O sistema aceita número com máscara, espaços, `+55` ou `55`, e normaliza para DDD + número.

**Aceite:**

- `(11) 98765-4321`, `11987654321` e `5511987654321` identificam a mesma pessoa.
- Número incompleto ou inválido mostra erro claro e não entra.

### RF-03 — Manter sessão no aparelho

**Prioridade:** P0  
**Status:** Feito

Depois de entrar, o mesmo aparelho reabre o evento sem pedir telefone de novo, enquanto a sessão for válida. Com vários eventos, a sessão precisa reconhecer em qual evento a pessoa está.

**Aceite:**

- Ao voltar à home ou ao link do evento, a pessoa autenticada entra direto.
- A sessão usa cookie `httpOnly`.

### RF-04 — Mostrar quem confirmou presença

**Prioridade:** P0  
**Status:** Feito

Quem entrou vê os nomes de quem vai ao evento, na ordem de confirmação. A lista também mostra quantas compras e quantas tarefas cada pessoa pegou.

**Aceite:**

- Lista vazia tem mensagem própria.
- A pessoa autenticada reconhece o próprio nome na lista.
- Quem pegou compra ou tarefa mostra a quantidade ao lado do nome.
- A conta inclui o que a pessoa ainda vai fazer e o que já foi feito.

### RF-05 — Corrigir o próprio nome

**Prioridade:** P0  
**Status:** Feito

A pessoa autenticada pode corrigir o nome exibido, sem alterar o telefone.

**Aceite:**

- O nome corrigido aparece na lista.
- Há confirmação de sucesso.
- Cancelar volta ao estado anterior.

### RF-06 — Entrar com outro telefone

**Prioridade:** P0  
**Status:** Feito

A pessoa pode encerrar a sessão atual e informar outro telefone, na home e no evento.

**Aceite:**

- A sessão é encerrada.
- A tela volta ao formulário de entrada.
- O texto da ação deixa claro que ela vai trocar de pessoa.

### RF-07 — Confirmar que a presença foi registrada

**Prioridade:** P1  
**Status:** Feito

Depois de entrar, a tela deixa óbvio que a presença foi confirmada.

**Aceite:**

- Há uma mensagem curta de sucesso.
- O próprio nome aparece em destaque na lista.

### RF-08 — Reconhecer quem já estava na lista

**Prioridade:** P1  
**Status:** Feito

Se o telefone já existe naquele evento, a pessoa entra de novo sem alterar o nome. A mensagem diz “Você já está na lista.” Criança, carne e acompanhantes continuam como estavam.

### RF-09 — Atualizar as listas ao reabrir ou voltar ao app

**Prioridade:** P1  
**Status:** Feito

Presenças, itens, tarefas e brincadeiras são buscados ao abrir e quando a pessoa volta para a aba.

### RF-10 — Contar presenças, pendências e responsáveis

**Prioridade:** P1  
**Status:** Feito

Cada bloco mostra um total útil: quantas pessoas vão, quantos itens ainda faltam, quantas tarefas estão abertas.

### RF-11 — Criar e abrir vários eventos

**Prioridade:** P0  
**Status:** Feito

O organizador cria um evento com nome. Data, horário e local são opcionais. Cada evento tem link próprio, presença própria, itens próprios, tarefas próprias e brincadeiras próprias.

**Aceite:**

- Um evento não mistura lista com outro.
- O link abre direto aquele evento.
- O organizador consegue voltar aos eventos que criou.

### RF-44 — Criar o evento em etapas

**Prioridade:** P1  
**Status:** Feito

Durante a criação, a pessoa preenche o evento em etapas e indica o que ele terá. Exemplos: vai ter churrasco, vai ter brincadeiras, vai ter tarefas. As áreas já existentes — pessoas, compras, tarefas, brincadeiras e o cálculo do churrasco — ficam habilitadas e aparecem conforme essas escolhas.

Quando a pessoa marca churrasco, o fluxo pede indicações de alimentos padrão. Alguns itens já vêm disponíveis, como algumas carnes e alguns nomes de itens. Também pede a quantidade de pessoas. Informar esse número ajuda; deixar em branco também vale.

Com essas respostas, o sistema gera uma lista de compras pré-preenchida. Se o churrasco já ficou confirmado na criação, o cálculo do churrasco entra como consequência desse fluxo: cada item com a tag Churrasco soma preço da unidade vezes a quantidade, e o total usa só esses itens.

A criação tem um modo rápido, para o fluxo não ficar longo. Nesse modo, a pessoa pula as perguntas opcionais, como churrasco, brincadeiras e tarefas, e cria o evento com o mínimo de informações. As áreas podem ser habilitadas depois, se ela quiser. As etapas opcionais só aparecem quando a pessoa opta por configurar algo específico. O fluxo é progressivo: começa simples e só aprofunda quando a pessoa escolhe.

**Aceite:**

- A criação do evento acontece em etapas, e não num único formulário.
- O modo rápido permite pular as perguntas opcionais, como churrasco, brincadeiras e tarefas.
- No modo rápido, o evento nasce com o mínimo de informações, e as áreas podem ser habilitadas depois.
- Etapa opcional só aparece quando a pessoa opta por configurar algo específico.
- Pergunta opcional não bloqueia a criação do evento.
- O fluxo começa simples e só aprofunda quando a pessoa escolhe configurar.
- Em uma das etapas, a pessoa indica o que o evento terá, como churrasco, brincadeiras e tarefas.
- Pessoas, compras, tarefas, brincadeiras e o cálculo do churrasco aparecem no evento conforme o que foi selecionado.
- Área que não foi escolhida não aparece como parte daquele evento.
- Ao marcar churrasco, o fluxo mostra alimentos padrão, com itens pré-disponibilizados, como algumas carnes e alguns nomes de itens.
- A pessoa pode escolher entre esses itens e seguir com a criação.
- O fluxo pergunta a quantidade de pessoas. Com o número informado, a lista usa essa quantidade. Sem o número, a criação continua.
- Depois das escolhas do churrasco, a lista de compras nasce pré-preenchida com os itens escolhidos.
- Os itens gerados para o churrasco entram com a tag Churrasco.
- Com o churrasco confirmado na criação, o cálculo usa preço da unidade vezes a quantidade de cada item com a tag Churrasco.
- O total do churrasco soma só os itens com essa tag.
- Item de Churrasco sem preço continua fora da soma, como no cálculo já descrito em RF-22.

### RF-41 — Mostrar e mudar o status do evento

**Prioridade:** P0  
**Status:** Feito

O evento tem status: Planejando, Acontecendo, Finalizado ou Cancelado. O evento novo começa em Planejando. Quem organiza muda o status. A home e o topo do evento mostram o status.

**Aceite:**

- Evento novo aparece como Planejando.
- Só quem organiza muda o status.
- Planejando e Acontecendo deixam o grupo combinar presença, compras, tarefas e brincadeiras.
- Encerrar marca o evento como Finalizado. Cancelar marca como Cancelado.
- Finalizado e Cancelado ficam só para consulta. Quem já estava na lista ainda abre o evento.
- Quem organiza pode reabrir o evento.
- A mudança de status avisa quem confirmou presença.

### RF-42 — Deletar o evento

**Prioridade:** P0  
**Status:** Feito

Quem organiza pode deletar o evento. A ação pede confirmação e apaga o evento com as listas daquele grupo.

**Aceite:**

- Só quem organiza vê Deletar evento.
- A ação pede confirmação.
- Depois de deletar, o evento some da home e o link deixa de abrir.
- Convidado não deleta o evento.

### RF-12 — Identificar o organizador do evento

**Prioridade:** P0  
**Status:** Feito

Quem cria o evento vira o organizador. A identificação usa o mesmo telefone da entrada, sem senha extra. Outra pessoa com telefone também pode organizar o mesmo evento.

**Aceite:**

- Depois de entrar, criar evento não pede telefone de novo.
- Esse telefone fica gravado como quem criou aquele evento.
- Na volta, o mesmo telefone reabre o evento como organizador, enquanto essa pessoa continuar organizando.
- Convidado não vê ação de criar item ou tarefa.
- Tentativa de criar item sem organizar o evento é recusada.
- Quem organiza também pode confirmar presença e assumir itens.

### RF-13 — Cadastrar itens de compra

**Prioridade:** P0  
**Status:** Feito

O organizador adiciona itens que precisam ser comprados para o evento. Cada item tem nome obrigatório. Quantidade, preço da unidade, observação e tags são opcionais.

**Aceite:**

- Item novo aparece no início da lista de compras.
- Item sem quantidade continua válido.
- Item sem preço continua válido.
- Com preço, o valor da unidade fica no verso do card. O toque no card vira o bloco e mostra esse preço; outro toque volta ao item.
- Item sem responsável fica marcado como pendente: o card fica amarelo, o resumo conta **Quem vai?** e, com o evento aberto, **Eu compro** assume o item.
- Só o organizador cria, edita ou remove item.
- O organizador pode marcar o item com tags, como Churrasco ou outra coisa.
- Item colocado pelo cálculo entra com quantidade, preço da unidade e a tag Churrasco.
- Com quantidade, o total da linha é preço × quantidade. Sem quantidade, o preço vale como total da linha.
- A lista pode ser filtrada pela tag.
- O ícone de pesquisa abre a barra e encontra o item pelo nome, pela tag, pela observação ou por quem compra.

### RF-13b — Guardar fotos das notas de compra

**Prioridade:** P1  
**Status:** Feito

Quem confirmou presença pode guardar a foto da nota, do cupom ou do comprovante do que foi comprado. As fotos ficam no bloco **Notas das compras**, na tela de compras. O nome do lugar, como mercado ou açougue, é opcional.

**Aceite:**

- A tela de compras mostra o bloco de notas, separado da lista de itens.
- Quem confirmou abre a câmera, fotografa a nota e guarda a foto.
- Quem confirmou vê as notas guardadas e pode abrir a foto.
- Quem guardou a nota, ou quem organiza, pode tirar a nota.
- Visitante sem presença não vê as notas.
- Lista vazia explica que ainda não há nota guardada.

### RF-14 — Cadastrar tarefas

**Prioridade:** P0  
**Status:** Feito

O organizador adiciona tarefas a fazer no evento, como buscar gelo, montar a mesa, separar o que chegou ou levar caixa de som. Organizar ou separar um item de compra entra como tarefa.

**Aceite:**

- Tarefa nova aparece na lista de tarefas.
- Tarefa sem responsável fica marcada como pendente.
- Só o organizador cria, edita ou remove tarefa.

### RF-15 — Assumir compra de um item

**Prioridade:** P0  
**Status:** Feito

A pessoa confirmada pode se colocar como responsável por comprar um item.

**Aceite:**

- Um toque em “Eu compro” inclui o próprio nome.
- O nome aparece na lista de quem compra aquele item.
- A pessoa pode sair dessa responsabilidade enquanto a compra ainda não foi marcada como feita.

### RF-16 — Organizar fica nas tarefas

**Prioridade:** P0  
**Status:** Feito

Organizar ou separar o que chegou não é papel do item de compra. Quem organiza cadastra isso como tarefa, e a pessoa confirmada assume com “Eu faço”.

**Aceite:**

- O item de compra mostra só quem compra.
- Organizar ou separar aparece na lista de tarefas, quando o organizador cadastrou essa tarefa.
- A mesma pessoa pode comprar um item e também assumir a tarefa de separar.

### RF-17 — Assumir uma tarefa

**Prioridade:** P0  
**Status:** Feito

A pessoa confirmada pode se colocar como responsável por uma tarefa.

**Aceite:**

- Um toque em “Eu faço” inclui o próprio nome.
- A pessoa pode sair da tarefa enquanto ela ainda não foi marcada como feita.

### RF-18 — Vários responsáveis no mesmo item ou tarefa

**Prioridade:** P0  
**Status:** Feito

Um item pode ter várias pessoas comprando. Uma tarefa pode ter várias pessoas.

**Aceite:**

- A lista mostra todos os nomes responsáveis.
- Entrar como responsável não remove quem já estava.
- Item ou tarefa continua visível mesmo depois de alguém assumir.

### RF-19 — Ver o que ainda está sem responsável

**Prioridade:** P1  
**Status:** Feito

O evento destaca itens sem comprador e tarefas sem ninguém.

**Aceite:**

- Pendência aparece com texto claro, não só com cor.
- Quem abre o evento entende o que ainda falta cobrir.

### RF-20 — Marcar item ou tarefa como feito

**Prioridade:** P1  
**Status:** Feito

Responsável ou organizador pode marcar compra ou tarefa como concluída.

**Aceite:**

- O estado feito fica visível para o grupo.
- Dá para reabrir se foi marcado por engano.
- Com o item ou a tarefa feitos, as ações de assumir, largar e tirar responsável somem. Reabrir devolve essas ações.

### RF-21 — Organizador coloca outra pessoa como responsável

**Prioridade:** P0  
**Status:** Feito

Além do “pegar para si”, o organizador pode colocar outra pessoa confirmada como responsável por comprar ou fazer.

**Aceite:**

- O organizador escolhe a pessoa pelo nome na lista de presença.
- Na escolha, dá para buscar o nome.
- Dá para atribuir compra ou tarefa enquanto o item ou a tarefa ainda não estão feitos.
- A atribuição não remove quem já era responsável.
- O organizador também pode tirar alguém de uma responsabilidade enquanto o item ou a tarefa ainda não estão feitos.
- Convidado não atribui outra pessoa; só assume ou larga a própria responsabilidade.
- Telefone da pessoa escolhida não aparece na tela.

### RF-22 — Calcular compras do churrasco pela lista

**Prioridade:** P0  
**Status:** Feito

O evento calcula quanto comprar de carne, acompanhamento, bebida, carvão, gelo e sal a partir da lista de presença. Adulto e criança entram com quantidades diferentes. Quem não come carne fica de fora da carne. Acompanhante também entra na conta. O total do churrasco soma os itens da lista de compras com a tag Churrasco.

**Aceite:**

- A conta usa a lista de presença, com adulto, criança, quem não come carne e acompanhante.
- Se a lista de compras ainda estiver vazia, o bloco mostra as quantidades sugeridas.
- Se a lista já tiver itens, o cálculo não monta uma lista paralela e não altera o que já está organizado.
- O total soma preço e quantidade dos itens com a tag Churrasco. Qualquer item com essa tag entra na conta.
- Item de Churrasco sem preço fica de fora da soma. O bloco avisa, e o item mostra o selo Sem preço.
- Sem nenhum preço, o bloco não destaca o total zerado.
- O bloco mostra o total dos itens de churrasco e o valor aproximado por pessoa, separado do caixa.
- Sem presença, o cálculo pede confirmação em vez de inventar quantidade.
- O cálculo aparece dentro do cartão de Compras. Link antigo com `#churrasco` abre essa tela.

### RF-23 — Organizador ajusta cerveja do churrasco

**Prioridade:** P0  
**Status:** Feito

O organizador informa quantos bebem cerveja e, se a lista ainda estiver vazia, ajusta os preços que entram nos itens sugeridos. A quantidade de pessoas do cálculo vem da lista de presença.

**Aceite:**

- Convidado vê o cálculo e não altera a cerveja nem os preços.
- Só o organizador grava o ajuste.
- O cálculo usa o tamanho da lista de presença.
- O preço do churrasco fica em cada item da lista de compras.
- Com a lista vazia, o organizador pode colocar as carnes e bebidas sugeridas na lista de compras, com quantidade, preço da unidade e a tag Churrasco.
- Com a lista já preenchida, essa ação não altera os itens existentes.

### RF-24 — Mostrar data, horário e local

**Prioridade:** P0  
**Status:** Feito

O evento pode ter data, horário e local. Quem abre o link vê esses dados antes de confirmar presença.

**Aceite:**

- Data, horário e local são opcionais.
- O link mostra o que foi preenchido.
- Só o organizador altera esses dados depois.

### RF-25 — Sair da lista de presença

**Prioridade:** P0  
**Status:** Feito

Quem confirmou pode sair da lista se não for mais. A pessoa deixa de contar no churrasco e larga o que tinha assumido.

**Aceite:**

- A ação pede confirmação antes de sair.
- O nome some da lista.
- Compras e tarefas dessa pessoa ficam livres de novo.
- A pessoa pode voltar depois com o mesmo telefone.

### RF-26 — Copiar resumo para o grupo

**Prioridade:** P1  
**Status:** Feito

Quem confirmou presença pode copiar um texto curto com pessoas, compras, total aproximado, valor por pessoa e as brincadeiras mais votadas.

**Aceite:**

- O texto aparece na tela e cabe numa mensagem de grupo.
- Inclui data, horário e local quando existirem.
- Inclui as brincadeiras com origem, votos e link, começando pelas mais votadas.
- Inclui o link do evento.
- Não mostra telefone.

### RF-27 — Cadastrar brincadeira com link

**Prioridade:** P0  
**Status:** Feito

Quem confirmou presença pode guardar uma brincadeira com nome e link. O app reconhece se o link veio do YouTube, do Instagram ou de outro lugar e mostra o ícone da origem.

**Aceite:**

- Nome e link são obrigatórios.
- Link sem `https` ainda funciona se o endereço for válido.
- YouTube e Instagram aparecem com o ícone e o nome da origem.
- Outro site aparece como outro link, com ícone próprio.
- O mesmo link não entra duas vezes no mesmo evento.
- Quem não confirmou presença não cadastra.

### RF-28 — Votar nas brincadeiras

**Prioridade:** P0  
**Status:** Feito

Quem confirmou pode votar nas brincadeiras que o grupo quer lembrar de fazer. As mais votadas sobem na lista.

**Aceite:**

- Um toque em “Quero essa” registra o voto.
- A mesma pessoa vota uma vez em cada brincadeira e pode tirar o voto.
- A lista mostra a quantidade de votos e os nomes de quem votou.
- A brincadeira com mais votos fica marcada para lembrar de fazer.
- Telefone de quem votou não aparece.

### RF-29 — Remover brincadeira

**Prioridade:** P1  
**Status:** Feito

Quem colocou o link pode tirá-lo. O organizador também pode tirar qualquer brincadeira do evento.

**Aceite:**

- Convidado remove só o link que colocou.
- Organizador remove qualquer link do evento.
- A brincadeira some da lista junto com os votos.
- Remover pede confirmação antes de tirar a brincadeira.

### RF-30 — Corrigir o nome do evento

**Prioridade:** P1  
**Status:** Feito

O organizador pode corrigir o nome do evento depois de criado.

**Aceite:**

- Só o organizador altera o nome.
- O nome novo aparece no topo e no resumo do grupo.
- Alterar o nome não apaga data, horário ou local.

### RF-38 — Publicar regras do evento

**Prioridade:** P1  
**Status:** Feito

O organizador escreve, num editor rico, as regras e como será o evento. Quem confirmou abre esse aviso pelo ícone no topo do evento. As regras aparecem numa gaveta abaixo do ícone.

**Aceite:**

- Só o organizador grava ou apaga as regras.
- Quem confirmou lê o texto formatado.
- Sem regras, o convidado não vê o ícone.
- O organizador vê o ícone mesmo sem texto, para escrever.
- O editor permite título, negrito, itálico, listas e links `http` ou `https`.

### RF-31 — Tirar alguém da lista

**Prioridade:** P1  
**Status:** Feito

O organizador pode tirar da lista uma pessoa que não vai mais. A pessoa deixa de contar no churrasco e larga o que tinha assumido.

**Aceite:**

- A ação pede confirmação antes de tirar.
- Só o organizador vê essa ação.
- O organizador não tira a si mesmo por esse caminho; para isso usa “Não vou mais”.
- O nome some da lista.
- Compras e tarefas dessa pessoa ficam livres de novo.
- A pessoa pode voltar depois com o mesmo telefone.

### RF-32 — Mostrar no topo o que ainda falta

**Prioridade:** P1  
**Status:** Feito

No topo do evento, antes das listas longas, a pessoa vê o que ainda está sem responsável.

**Aceite:**

- Lista compras sem comprador e tarefas abertas sem ninguém.
- Se o valor por pessoa estiver definido, quem organiza também vê quem ainda não pagou. Quem está isento não entra nessa pendência. O convidado não vê essa pendência de pagamento.
- Cada pendência leva à lista de compras, de tarefas ou de pessoas.
- Se tudo estiver coberto, o bloco diz que compras e tarefas estão cobertas. Com valor definido, inclui os pagamentos.

### RF-33 — Definir o valor por pessoa

**Prioridade:** P0  
**Status:** Feito

O evento pode ter um custo por pessoa confirmada. Só o organizador define ou corrige esse valor.

**Aceite:**

- O organizador informa o valor por pessoa.
- Quem confirmou vê o valor.
- Sem valor, a tela pede para o organizador definir.
- Convidado não altera o valor.

### RF-34 — Marcar quem já pagou

**Prioridade:** P0  
**Status:** Feito

O organizador marca quem já pagou e pode colocar o valor real que a pessoa pagou. Só quem organiza vê, na lista, pago, falta pagar ou isento.

**Aceite:**

- Só o organizador marca ou desmarca o pagamento.
- Marcar pago registra o valor por pessoa. Quem organiza pode alterar esse valor depois, se a pessoa pagou a mais ou a menos, tocando no selo Pago.
- A pessoa vê o próprio estado em Você, com o valor pago quando o pagamento estiver marcado.
- Com o valor definido, só quem organiza vê em cada nome se a pessoa já pagou, o valor pago, se falta pagar ou se está isenta.
- O convidado não vê quem pagou ou deixou de pagar, nem o valor pago de outra pessoa.
- Sem valor definido, ninguém é marcado como pago.
- Quem está isento não entra no caixa e não aparece como falta pagar.
- Só o organizador marca ou tira o isento.

### RF-35 — Organizador adiciona pessoa pelo telefone

**Prioridade:** P0  
**Status:** Feito

O organizador coloca uma pessoa no evento com nome. O telefone é opcional. Com telefone, a pessoa aparece na lista e fica pendente de confirmar o nick. Sem telefone, o nome entra direto e a pessoa conta no churrasco. O organizador também pode marcar a pessoa como isenta.

**Aceite:**

- Só o organizador adiciona pessoa.
- O nome é obrigatório. O telefone é opcional.
- O telefone de outra pessoa não aparece na lista.
- Quem foi adicionado com telefone vê o evento ao entrar com o mesmo número.
- Antes de ver o evento, a pessoa com telefone confirma ou corrige o nick.
- Enquanto o nick não foi confirmado, a lista mostra “falta confirmar”.
- Número já presente no evento não entra de novo.
- Pessoa sem telefone entra na lista, conta no churrasco e pode receber responsabilidade.
- Pessoa sem telefone não abre o evento sozinha.

### RF-36 — Mostrar o caixa do evento

**Prioridade:** P0  
**Status:** Feito

Com o valor por pessoa definido, só quem organiza vê o caixa: total, quantas pessoas já pagaram, o arrecadado, quanto falta, quanto já gastou e quanto ainda tem no caixa.

**Aceite:**

- Só o organizador vê o caixa.
- O convidado vê o valor por pessoa e a chave Pix, sem o caixa.
- O total é o valor por pessoa vezes o número de pessoas que não estão isentas.
- O valor recebido soma o valor real de cada pessoa marcada como pago.
- Se a pessoa pagou a mais ou a menos, o arrecadado e o que falta usam esse valor real.
- O já gastou soma preço e quantidade dos itens com a compra marcada como feita. Com quantidade, o total da linha é preço × quantidade. Sem quantidade, o preço vale como total da linha.
- Compra feita sem preço fica de fora do gasto. O caixa avisa quantas compras ficaram de fora.
- O valor no caixa é o arrecadado menos o já gastou. Esse valor pode ficar negativo.
- Sem valor definido, o caixa não aparece.

### RF-37 — Cadastrar chave Pix do evento

**Prioridade:** P0  
**Status:** Feito

O organizador cadastra a chave Pix do evento. Quem confirmou vê a chave e pode copiar.

**Aceite:**

- Só o organizador cadastra, altera ou tira a chave.
- A chave aparece na tela de pessoas.
- Quem ainda não pagou também vê a chave em Você.
- Na home e no início do evento, quem ainda não pagou vê o valor e **Pagar com Pix**, que abre o Pix.
- Dá para copiar a chave.
- O app reconhece se a chave é CPF, CNPJ, e-mail, telefone ou chave aleatória e mostra a máscara desse tipo.
- Visitante sem presença não vê a chave.

### RF-39 — Colocar outra pessoa para organizar o evento

**Prioridade:** P0  
**Status:** Feito

Quem organiza pode colocar outra pessoa da lista, com telefone, para organizar o mesmo evento. Essa pessoa passa a ter as mesmas ações de organização.

**Aceite:**

- Só quem organiza vê essa ação.
- A pessoa escolhida precisa ter telefone, para entrar e administrar o evento.
- Sem telefone, a pessoa continua na lista e não organiza.
- Na lista, quem organiza aparece com uma coroa dourada ao lado do nome. O toque na coroa mostra o texto Organiza.
- Quem organiza e já pagou usa o mesmo fundo menta e o mesmo selo Pago das outras pessoas.
- Quem passou a organizar vê as mesmas ações de quem criou o evento.
- Dá para tirar alguém da organização, se ainda restar pelo menos uma pessoa organizando.
- A última pessoa que organiza não sai da lista enquanto não colocar outra no lugar.
- O telefone da pessoa escolhida continua oculto.

### RF-40 — Ver notificações do evento

**Prioridade:** P1  
**Status:** Feito

Quem confirmou presença vê, no sino do evento, o que mudou e ainda não leu. A notificação leva à tela correspondente. O sino fica dentro do app. As notificações push, quando a pessoa ligar, levam o mesmo aviso ao aparelho, como no RF-49. O WhatsApp, quando ligado, sai só se quem organiza disparar, como no RF-45.

**Aceite:**

- O sino mostra quantas notificações ainda não foram lidas.
- Abrir o sino marca as notificações como lidas.
- Toque numa notificação abre pessoas, compras, tarefas ou o início do evento.
- A pessoa recebe aviso quando entra numa compra ou tarefa, quando o pagamento muda, quando o valor ou o Pix mudam e quando as regras, a data ou o local mudam.
- Quem organiza também vê quando alguém entra na lista, assume algo ou marca como feito.
- A home mostra quantas notificações novas cada evento tem.
- Telefone de outra pessoa não aparece na notificação.
- Lista vazia diz que ainda não há notificação.

### RF-45 — Enviar alertas pelo WhatsApp

**Prioridade:** P2  
**Status:** Feito

O evento pode usar a Evolution API para enviar alertas e mensagens de WhatsApp aos membros. A função é opcional: quem organiza escolhe se as mensagens ficam ativas. Com a função desligada, o evento segue só com os avisos de dentro do app.

Quem organiza dispara cada tipo de mensagem. O envio não sai sozinho.

Quem organiza também escolhe o tom das mensagens, entre três opções pré-definidas. Rústico é direto e sem cerimônia. Brincadeira usa humor leve. Cordial é mais educado e organizado, adequado para cobranças sem soar agressivo. O tom escolhido vale para o evento inteiro.

Por enquanto, os tipos de mensagem são estes: pessoas que ainda não pagaram; tarefas que ainda faltam preencher; tarefas com limite de data para execução; lembrete da data e do local para quem confirmou presença; cobrança de confirmação para quem o organizador adicionou e ainda não confirmou; resumo de gastos depois do evento, com a divisão por pessoa. Exemplos de uso: cobrar quem ainda não pagou, avisar sobre tarefa pendente de preenchimento, avisar sobre tarefa com data limite, lembrar data e local, pedir a confirmação de quem o organizador adicionou e mandar o resumo de gastos.

O prazo da tarefa entra neste requisito. O cadastro desse prazo está no RF-47.

O WhatsApp fica reservado para cobranças e prazos, que precisam chegar na pessoa. Cada disparo tem custo. Por isso, aviso de atribuição de tarefa, quando alguém se voluntaria, não sai pelo WhatsApp e fica só dentro do app.

A conversa em que o membro pergunta sobre o evento e pede algumas ações no chat do WhatsApp entra no RF-52. Essa conversa só funciona com o MCP e o WhatsApp ligados.

**Aceite:**

- A função usa a Evolution API para enviar alertas e mensagens de WhatsApp aos membros do evento.
- Quem organiza liga ou desliga o envio. Sem ativar, nenhum membro recebe mensagem por esse caminho.
- Quem organiza dispara cada tipo de mensagem. O sistema não envia sozinho.
- Quem organiza abre a área **Mensagens** para ligar o envio, escolher o tom e disparar.
- Com a função ligada, quem organiza pode cobrar pessoas que ainda não pagaram.
- Com a função ligada, quem organiza pode avisar sobre tarefas pendentes de preenchimento.
- Com a função ligada, quem organiza pode avisar sobre tarefas que têm limite de data para execução.
- Com a função ligada, quem organiza pode lembrar a data e o local do evento para quem confirmou presença.
- Com a função ligada, quem organiza pode cobrar a confirmação de quem foi adicionado por quem organiza e ainda não confirmou.
- A cobrança de confirmação vale para a pessoa adicionada pelo organizador. Quem só tem o link, e ainda não foi adicionado, fica de fora.
- Com a função ligada, quem organiza pode enviar, depois do evento, o resumo de gastos com a divisão por pessoa.
- Os tipos de mensagem, por enquanto, ficam nesses seis: falta de pagamento, tarefa ainda sem preenchimento, tarefa com limite de data, lembrete de data e local, cobrança de confirmação e resumo de gastos.
- O WhatsApp fica reservado para cobranças e prazos.
- Aviso de atribuição de tarefa, quando alguém se voluntaria, não sai pelo WhatsApp e fica só dentro do app, porque cada disparo tem custo.
- Quem organiza escolhe o tom entre três opções: Rústico, Brincadeira e Cordial.
- Rústico é direto e sem cerimônia.
- Brincadeira usa humor leve.
- Cordial é mais educado e organizado, adequado para cobranças sem soar agressivo.
- O tom vale para o evento inteiro. A mensagem sai no tom escolhido para aquele evento.
- Pessoa sem telefone não recebe a mensagem pelo WhatsApp.
- O telefone de outra pessoa continua oculto nas listas e nas telas do evento.
- A conversa do membro no chat do WhatsApp não entra neste requisito. Ela segue o RF-52.

### RF-46 — Histórico e recusa das mensagens de WhatsApp

**Prioridade:** P2  
**Status:** Feito

A comunicação por WhatsApp guarda o histórico de cada envio: qual mensagem foi enviada, para quem e quando. Esse registro evita discussão posterior sobre cobrança ou aviso.

Cada membro pode recusar, por conta própria, as mensagens de WhatsApp. A recusa vale só para essa pessoa. A comunicação do evento continua ativa, e os demais membros seguem recebendo normalmente.

**Aceite:**

- Cada envio de WhatsApp fica registrado com a mensagem, o destinatário e o horário.
- Quem organiza consegue consultar esse histórico na área **Mensagens**.
- O histórico mostra o bastante para conferir se uma cobrança ou um aviso foi enviado.
- Cada membro pode escolher não receber mensagens por WhatsApp.
- A recusa de um membro não desliga o envio para o evento inteiro.
- Quem não recusou continua recebendo as mensagens normalmente.
- A pessoa que recusou pode voltar a receber, se quiser.
- O telefone de outra pessoa continua oculto nas listas e no histórico visível aos demais membros.
- A recusa vale para os disparos de quem organiza. A pergunta que a própria pessoa manda no chat segue o RF-52.

### RF-47 — Colocar prazo na tarefa

**Prioridade:** P1  
**Status:** Feito

O organizador pode colocar um prazo na tarefa. O prazo é a data limite para fazer. A tarefa continua válida sem prazo. Quem confirmou vê o prazo na lista. Se a data já passou e a tarefa ainda não foi feita, a lista avisa que o prazo passou.

**Aceite:**

- Só o organizador coloca, muda ou tira o prazo.
- Tarefa sem prazo continua válida.
- O prazo é uma data. Data inválida não é aceita.
- Quem confirmou vê o prazo na tarefa, quando ele existe.
- Tarefa feita não marca o prazo como passado.
- Tarefa aberta com data anterior a hoje mostra que o prazo passou.
- O aviso de WhatsApp de tarefa com limite de data usa esse prazo.

### RF-48 — Organizar o amigo secreto do evento

**Prioridade:** P1  
**Status:** Pendente de verificação pelo usuário

O evento pode ter a área **Amigo secreto**. A área é opcional, como Brincadeiras e Tarefas. Entra na criação, se a pessoa escolher, ou depois, em Ajustes. Com a área desligada, o evento segue sem essa parte. Área que não foi escolhida não aparece naquele evento.

Quem confirmou presença entra no amigo secreto por conta própria. Pessoa sem telefone não entra, porque não consegue abrir o evento para ver quem tirou. Quem ainda precisa confirmar o nick também fica de fora até confirmar. Quem está isento do valor do evento pode entrar. Acompanhante não entra sozinho: só entra quem está na lista de presença.

Cada pessoa que entrou pode escrever uma dica do presente. A dica é opcional. Quem organiza pode combinar o valor do presente. O valor também é opcional e fica separado do valor por pessoa do evento. O perfil da pessoa, com gênero, quanto calça e quanto veste, entra no RF-50.

Quem organiza dispara o sorteio. O sorteio pede pelo menos três pessoas no amigo secreto. Ninguém tira a si mesmo. Cada pessoa tira exatamente uma, e cada pessoa é tirada por exatamente uma.

Depois do sorteio, cada pessoa vê só quem tirou, a dica dessa pessoa e o que o perfil dela tiver de gênero, quanto calça e quanto veste. Quem tirou quem não aparece para o grupo, nem para quem organiza. Quem organiza vê os nomes de quem entrou, sem o resultado do sorteio. Se quem organiza também entrou, vê só o próprio resultado, como as outras pessoas.

O resumo do grupo, as listas e as notificações não mostram o resultado do sorteio de outra pessoa. A notificação da própria pessoa diz que o amigo secreto foi sorteado e leva à área. O WhatsApp não envia quem a pessoa tirou. Esse combinado fica só dentro do app.

Antes do sorteio, a pessoa pode sair do amigo secreto. Quem organiza também pode tirar alguém do amigo secreto, sem tirar essa pessoa da lista do evento. Depois do sorteio, se alguém do sorteio sair da lista do evento ou for tirado da lista, o sorteio deixa de valer. A área avisa que o sorteio precisa acontecer de novo. Quem organiza pode sortear de novo com quem ainda está no amigo secreto. Quem entra no evento depois do sorteio não entra naquele sorteio.

A dica pode ser corrigida até o evento ser encerrado ou cancelado. Quem tirou essa pessoa lê a dica atualizada. O perfil também pode ser corrigido nesse prazo, e quem tirou essa pessoa lê o gênero e os tamanhos atualizados. Evento Finalizado ou Cancelado fica só para consulta. Quem já tinha sorteio ainda vê quem tirou.

**Aceite:**

- A área Amigo secreto pode ser escolhida na criação do evento e ligada ou desligada depois, em Ajustes.
- No modo rápido, a área não entra sozinha. Quem organiza liga depois, se quiser.
- Área desligada não aparece na barra, no início nem em Mais.
- Só quem confirmou presença vê a área. Visitante sem presença não vê quem entrou nem o sorteio.
- Quem confirmou entra ou sai do amigo secreto por conta própria, enquanto o sorteio ainda não aconteceu.
- Pessoa sem telefone não entra no amigo secreto.
- Quem ainda não confirmou o nick não entra até confirmar.
- Quem está isento pode entrar.
- Acompanhante não entra no sorteio.
- Quem organiza vê os nomes de quem entrou no amigo secreto.
- Quem organiza pode tirar alguém do amigo secreto antes do sorteio, sem tirar essa pessoa da lista do evento.
- Cada pessoa que entrou pode escrever, corrigir ou apagar a própria dica do presente.
- A dica é opcional. Sem dica, o sorteio continua válido.
- Só a pessoa que tirou alguém lê a dica dessa pessoa. O grupo e quem organiza não leem a dica das outras pessoas.
- Quem organiza pode definir, corrigir ou tirar o valor combinado do presente.
- O valor do presente é opcional. Sem valor, o sorteio continua válido.
- O valor do presente não entra no caixa e não altera o valor por pessoa do evento.
- Quem confirmou vê o valor combinado, quando ele existe.
- Só quem organiza dispara o sorteio.
- O sorteio não acontece com menos de três pessoas no amigo secreto. A área diz o que ainda falta.
- Ninguém tira o próprio nome.
- Cada pessoa do sorteio tira exatamente um nome, e cada nome é tirado por exatamente uma pessoa.
- Depois do sorteio, a pessoa vê só quem ela tirou, a dica dessa pessoa e o que o perfil dela tiver de gênero, quanto calça e quanto veste.
- A pessoa não vê quem tirou ela, nem quem as outras pessoas tiraram.
- Sem gênero ou tamanho no perfil, o sorteio continua válido. A área mostra só o que a pessoa preencheu.
- Quem organiza não vê o resultado do sorteio das outras pessoas.
- O resultado do sorteio de outra pessoa não entra na lista de pessoas, no resumo do grupo, na notificação de outra pessoa nem na resposta das listas.
- Depois do sorteio, a própria pessoa recebe no sino o aviso de que o amigo secreto foi sorteado. O aviso abre a área e não precisa mostrar o nome de quem ela tirou.
- O WhatsApp não envia o resultado do amigo secreto.
- Telefone de outra pessoa continua oculto na área.
- Depois do sorteio, a pessoa não sai do amigo secreto sozinha. Para isso, sai da lista do evento, como no RF-25.
- Se alguém do sorteio sair da lista, ou for tirado da lista, o sorteio deixa de valer para o grupo.
- Com o sorteio desfeito, cada pessoa vê que o amigo secreto precisa ser sorteado de novo, e o nome anterior some.
- Quem organiza pode sortear de novo só com quem ainda está no amigo secreto e ainda está na lista.
- Quem entra no evento depois do sorteio não entra naquele sorteio.
- Com o evento Finalizado ou Cancelado, a área fica só para consulta. Quem já tinha sorteio ainda vê quem tirou, a dica e o que o perfil tiver de gênero e tamanhos.
- Convidado não dispara o sorteio, não tira outra pessoa do amigo secreto e não altera o valor combinado.

### RF-49 — Receber notificações push no aparelho

**Prioridade:** P1  
**Status:** Pendente de verificação pelo usuário

Quem confirmou presença pode ligar as notificações push neste aparelho. Com o push ligado, o mesmo aviso que já entra no sino do evento, como no RF-40, também chega no aparelho, mesmo com o app fechado ou em segundo plano.

O push é escolha da pessoa. O app não liga sozinho e não pede a permissão na primeira abertura. A pessoa liga em Você. Sem permissão do aparelho, o evento segue só com o sino e, se quem organiza disparar, com o WhatsApp.

O sino continua sendo o lugar para ler o que mudou. O push só leva o aviso até a pessoa. Toque no push abre o evento e a tela correspondente, como o toque numa notificação do sino.

O push usa os mesmos avisos do sino: o que a pessoa já receberia ao abrir o evento. Quem fez a mudança não recebe o próprio aviso. Telefone de outra pessoa não aparece no push. O resultado do amigo secreto de outra pessoa também não aparece.

O WhatsApp continua reservado para cobranças e prazos, como no RF-45. O push não substitui esse disparo e não cobra quem ainda não pagou. Aviso de atribuição, quando alguém se voluntaria, pode sair no push, porque já fica no sino e não tem o custo do WhatsApp.

Cada pessoa pode desligar o push neste aparelho e depois ligar de novo. Desligar vale só para esse aparelho. Os outros aparelhos da mesma pessoa, e as outras pessoas do evento, seguem como estavam. Recusar o WhatsApp não desliga o push. Desligar o push não desliga o WhatsApp nem o sino.

Pessoa sem telefone, visitante sem presença e quem ainda não entrou neste aparelho não recebem push. Com o evento aberto na tela, o sino já mostra a mudança; o push fica para quando o app não está à vista.

Em alguns celulares, o aviso só chega depois que a pessoa coloca o app na tela inicial e permite as notificações. Se o aparelho recusar ou o navegador não tiver push, o app diz isso e continua com o sino.

O texto do push segue o idioma deste aparelho. Evento Finalizado ou Cancelado ainda pode avisar a mudança de status. Depois disso, o evento fica só para consulta.

**Aceite:**

- Quem confirmou presença pode ligar as notificações push neste aparelho.
- O app não liga o push sozinho.
- O pedido de permissão não aparece na primeira abertura, nem na entrada, nem no walkthrough.
- A pessoa liga e desliga o push em Você.
- Sem ligar, nenhum push sai para essa pessoa neste aparelho.
- Com o push ligado, o aviso que entra no sino também chega no aparelho, com o app fechado ou em segundo plano.
- O push repete o aviso do sino. Não cria um tipo de aviso que o sino não tenha.
- Quem fez a mudança não recebe o próprio push.
- Toque no push abre o evento e a tela daquele aviso.
- Sem sessão, o toque pede para entrar e depois abre o evento.
- Telefone de outra pessoa não aparece no push.
- O push não mostra o resultado do amigo secreto de outra pessoa.
- O push não envia cobrança de pagamento, lembrete de prazo nem os outros disparos do WhatsApp.
- Aviso de atribuição de compra ou tarefa pode sair no push, porque já fica no sino.
- A pessoa pode desligar o push neste aparelho e depois ligar de novo.
- Desligar o push num aparelho não desliga o push nos outros aparelhos da mesma pessoa.
- Desligar o push não desliga o sino.
- Recusar o WhatsApp não desliga o push. Desligar o push não volta a ligar o WhatsApp nem desliga o WhatsApp.
- Pessoa sem telefone não recebe push.
- Visitante sem presença confirmada não recebe push daquele evento.
- Quem saiu da lista, ou foi tirado da lista, deixa de receber push daquele evento.
- Com o evento aberto na tela, a mudança aparece no sino e não precisa de um push por cima.
- Se a pessoa recusar a permissão, o app diz que o aviso continua no sino e explica que dá para ligar depois.
- Se o aparelho ou o navegador não tiver push, o app diz isso e o sino continua funcionando.
- Em aparelho que só recebe push com o app na tela inicial, o app explica esse passo antes de pedir a permissão.
- O texto do push aparece no idioma deste aparelho.
- Quem organiza não liga nem desliga o push das outras pessoas.
- A home continua mostrando quantas notificações novas cada evento tem, como no RF-40.

### RF-50 — Guardar o perfil da pessoa

**Prioridade:** P1  
**Status:** Pendente de verificação pelo usuário

A conta da pessoa passa a ter um perfil, além do nome. O perfil guarda gênero, quanto calça e quanto veste. Esses dados ajudam o amigo secreto: quem tirou alguém precisa saber o tamanho na hora de escolher o presente. O perfil também guarda as bebidas que a pessoa costuma tomar, como no RF-54.

O perfil é da conta, não de um evento. A pessoa preenche uma vez e o mesmo perfil vale nos eventos em que ela entrar. Adulto ou criança, carne e acompanhantes continuam em cada evento, em Você: mudam de festa para festa. As bebidas do perfil entram no evento na hora da presença. A pessoa pode ajustar as bebidas daquela festa, como no RF-54.

Gênero, quanto calça, quanto veste e as bebidas são opcionais. Sem eles, a pessoa entra no evento e no amigo secreto do mesmo jeito. O cadastro continua pedindo só telefone e nome.

Gênero, quando preenchido, é Masculino ou Feminino. Quanto calça e quanto veste aceitam o tamanho que a pessoa usa, como 38, 40, P, M ou G. Cada campo cabe num tamanho curto.

A pessoa vê e corrige o próprio perfil depois de entrar, na home, e também pelo atalho em Você. Quem organiza não preenche o perfil de outra pessoa. Pessoa sem telefone não tem conta neste app, então não guarda esse perfil.

A lista de pessoas continua mostrando só o nome. Gênero, tamanhos e bebidas não aparecem para o grupo. Telefone de outra pessoa continua oculto.

No amigo secreto, depois do sorteio, só quem tirou aquela pessoa vê o gênero e os tamanhos dela, junto com a dica do presente. Antes do sorteio, ninguém vê o perfil das outras pessoas. Quem organiza também não vê o perfil das outras pessoas, a menos que tenha tirado aquela pessoa no sorteio.

Se a pessoa corrigir o perfil, quem a tirou lê o valor novo. Evento Finalizado ou Cancelado deixa o perfil só para consulta naquele evento. A pessoa ainda pode corrigir o perfil da conta para os próximos eventos.

**Aceite:**

- Depois de entrar, a pessoa abre o próprio perfil.
- O perfil mostra o nome, o gênero, quanto calça, quanto veste e as bebidas, como no RF-54.
- A pessoa corrige o gênero, quanto calça e quanto veste. O nome continua no RF-05. As bebidas do perfil seguem o RF-54.
- Gênero, quanto calça, quanto veste e as bebidas são opcionais.
- Sem esses dados, a pessoa entra no evento e no amigo secreto.
- O cadastro continua pedindo só telefone e nome.
- As bebidas habituais ficam no perfil. O evento guarda as bebidas daquela festa, como no RF-54.
- Gênero aceita Masculino ou Feminino. Outro valor não é aceito.
- Quanto calça e quanto veste aceitam o tamanho informado pela pessoa, até um limite curto. Texto vazio deixa o campo sem tamanho.
- O perfil fica na conta. O mesmo gênero e os mesmos tamanhos aparecem em outro evento da mesma pessoa.
- Adulto ou criança, carne e acompanhantes continuam por evento e ficam fora deste perfil.
- As bebidas habituais ficam no perfil e pré-preenchem o evento, como no RF-54.
- A home, depois de entrar, leva ao perfil.
- Você também leva ao perfil.
- Quem organiza não altera o perfil de outra pessoa.
- A lista de pessoas não mostra gênero, quanto calça, quanto veste nem as bebidas.
- O resumo do grupo não mostra gênero nem tamanhos.
- Telefone de outra pessoa continua oculto no perfil.
- Antes do sorteio, ninguém vê o perfil das outras pessoas.
- Depois do sorteio, só quem tirou a pessoa vê o gênero e os tamanhos dela, quando existirem.
- Quem organiza não vê o perfil das outras pessoas, salvo se tiver tirado aquela pessoa no sorteio.
- A pessoa vê o próprio perfil completo.
- Se a pessoa corrigir o perfil depois do sorteio, quem a tirou lê o gênero e os tamanhos atualizados.
- Visitante sem sessão não abre o perfil de ninguém.
- Com o evento Finalizado ou Cancelado, o perfil daquele evento fica só para consulta no amigo secreto. A conta ainda pode corrigir o perfil para os próximos eventos.

### RF-51 — Instalar o app neste aparelho

**Prioridade:** P1  
**Status:** Feito

Qualquer pessoa pode colocar o DaGalera na tela inicial deste aparelho. O app continua sendo o mesmo site. O link do evento segue funcionando no navegador. Instalar é escolha da pessoa: o app não pede isso na primeira abertura e não bloqueia a entrada.

No Android e no computador, **Instalar o app** abre o pedido do navegador quando ele estiver disponível. No iPhone, a pessoa usa Compartilhar e Adicionar à Tela de Início. O app explica esse passo. Com o ícone na tela inicial, o DaGalera abre em tela cheia, sem a barra do navegador.

O app precisa de internet para abrir o evento. Sem conexão, a tela diz isso e deixa tentar de novo. Listas, sessão e dados continuam no servidor.

**Aceite:**

- A entrada, a home, o link do evento e a gaveta Mais mostram **Instalar o app**, quando o app ainda não está instalado neste aparelho.
- Com o app já aberto pela tela inicial, **Instalar o app** some.
- No Android e no computador, o toque pede a instalação quando o navegador permite.
- No iPhone, o toque explica Compartilhar e Adicionar à Tela de Início.
- Instalar não é obrigatório para entrar, confirmar presença ou usar o evento.
- O ícone, o nome curto e a tela cheia aparecem depois da instalação.
- Sem internet, o app instalado mostra que precisa de conexão e oferece tentar de novo.
- Textos no idioma escolhido neste aparelho.

### RF-52 — Ligar o MCP do app e conversar no WhatsApp

**Prioridade:** P2  
**Status:** Pendente de verificação pelo usuário

O app pode ligar um MCP do próprio DaGalera. O MCP deixa consultar o evento e fazer, com as mesmas regras do app, o que a pessoa já poderia fazer na tela. Quem organiza liga ou desliga o MCP daquele evento. O MCP começa desligado.

A conversa com os membros acontece no chat do WhatsApp. Ela só funciona quando o MCP daquele evento está ligado e o WhatsApp daquele evento também está ligado, como no RF-45. Com o MCP desligado, o WhatsApp segue só com os disparos de quem organiza. Com o WhatsApp desligado, o MCP não abre conversa no chat.

Quem está na lista daquele evento, com o mesmo telefone do WhatsApp, pode perguntar sobre o evento e pedir algumas ações. O telefone identifica a pessoa. A resposta sai no mesmo chat, pela Evolution API. Cada resposta tem o custo de um envio.

Se a pessoa estiver em mais de um evento com MCP e WhatsApp ligados, o chat pergunta de qual evento ela quer falar. Sem dizer o evento, nada é alterado. Telefone que não está em nenhum desses eventos não vê lista, compra, tarefa nem pagamento. O chat pede para a pessoa entrar no evento pelo app.

A pessoa pergunta com as próprias palavras. Exemplos: quem vai, o que falta comprar, quais tarefas estão abertas, qual é a data e o local, quanto está o valor por pessoa, qual é a chave Pix, se ela já pagou, o que o churrasco sugere e quais brincadeiras estão na frente. Quem organiza também pode perguntar o caixa e quem ainda não pagou. O convidado não recebe o caixa nem a lista de quem pagou.

A pessoa também pode pedir para fazer o que já faria no app. O convidado pode assumir ou largar uma compra, assumir ou largar uma tarefa, marcar como feito o que ele mesmo pode marcar, colocar uma brincadeira, votar e corrigir os próprios dados do churrasco, do perfil e das bebidas. Quem organiza também pode cadastrar item e tarefa, colocar alguém como responsável e marcar pagamento. A ação no chat segue a mesma permissão da tela. Convidado não cria item, não cria tarefa, não marca pagamento e não coloca outra pessoa como responsável.

Algumas ações continuam só no app, porque pedem confirmação ou mudam o evento inteiro: sair da lista, tirar alguém da lista, encerrar, cancelar, reabrir, deletar o evento, ligar ou desligar o WhatsApp, ligar ou desligar o MCP e disparar as mensagens de cobrança. O sorteio do amigo secreto também fica no app.

A resposta mostra só o que aquela pessoa já veria no evento. Telefone de outra pessoa não aparece. Gênero e tamanhos de outra pessoa só aparecem para quem tirou ela no amigo secreto, como no RF-50. O resultado do amigo secreto de outra pessoa não aparece. Quem ainda não confirmou o nick entra no chat só depois de confirmar no app.

A recusa do WhatsApp, como no RF-46, continua valendo para os disparos de quem organiza. Quem recusou ainda pode perguntar no chat e recebe a resposta da própria pergunta, porque foi a pessoa que abriu a conversa. Pessoa sem telefone não usa esse chat.

Evento Finalizado ou Cancelado responde perguntas e não faz ação que altere o evento. Quem organiza consulta, na área **Mensagens**, o que foi perguntado, o que foi feito, quem pediu e quando, sem mostrar telefone.

**Aceite:**

- Quem organiza liga ou desliga o MCP daquele evento.
- O MCP começa desligado.
- Só quem organiza liga ou desliga o MCP.
- A conversa no WhatsApp só acontece com o MCP e o WhatsApp daquele evento ligados.
- Com o MCP desligado, o membro não consulta o evento nem pede ação pelo chat.
- Com o WhatsApp desligado, o MCP não responde no chat.
- Quem está na lista, com o telefone do WhatsApp, pode perguntar sobre aquele evento.
- O telefone identifica quem está falando. A resposta não mostra o telefone de outra pessoa.
- Pessoa que não está na lista daquele evento não vê os dados do evento.
- Se a pessoa estiver em mais de um evento com MCP e WhatsApp ligados, o chat pergunta de qual evento se trata.
- Sem escolher o evento, o chat não altera nada.
- A pessoa pode perguntar quem vai, o que falta comprar, quais tarefas estão abertas, data, horário, local, valor por pessoa, chave Pix, o próprio pagamento, o churrasco e as brincadeiras.
- Quem organiza pode perguntar o caixa e quem ainda não pagou.
- O convidado não recebe o caixa nem quem pagou ou deixou de pagar.
- O convidado pode pedir para assumir ou largar uma compra ou uma tarefa, no mesmo critério da tela.
- O convidado pode pedir para marcar como feito o que ele mesmo pode marcar na tela.
- O convidado pode pedir para colocar uma brincadeira e votar.
- O convidado pode pedir para corrigir os próprios dados do churrasco, do perfil e das bebidas.
- Quem organiza pode pedir para cadastrar item e tarefa, colocar alguém como responsável e marcar pagamento.
- Convidado não cria item, não cria tarefa, não marca pagamento e não coloca outra pessoa como responsável pelo chat.
- Sair da lista, tirar alguém da lista, encerrar, cancelar, reabrir, deletar, ligar o WhatsApp, ligar o MCP, disparar cobrança e sortear o amigo secreto continuam no app.
- A resposta do amigo secreto mostra só quem a própria pessoa tirou, a dica e o perfil dessa pessoa, quando existirem.
- O chat não mostra quem tirou outra pessoa.
- Quem ainda não confirmou o nick não usa o chat até confirmar no app.
- Pessoa sem telefone não usa o chat.
- Quem recusou o WhatsApp ainda pode perguntar e recebe a resposta da própria pergunta.
- A recusa continua impedindo os disparos de quem organiza para essa pessoa.
- Cada resposta no chat usa a Evolution API.
- Evento Finalizado ou Cancelado responde e não altera o evento pelo chat.
- Quem organiza vê, em **Mensagens**, o histórico da conversa: o pedido, o que foi feito, o nome de quem pediu e o horário.
- O histórico da conversa não mostra telefone.
- Convidado não liga o MCP e não vê o histórico das outras pessoas.
- O tom do evento, escolhido no RF-45, vale também para a resposta do chat.

### RF-53 — Disponibilizar a área de Mini games

**Prioridade:** P1  
**Status:** Pendente de verificação pelo usuário

O evento pode ter a área **Mini games**. Essa área é diferente de Brincadeiras. Brincadeiras guarda links e votos, como no RF-27, no RF-28 e no RF-29. Mini games oferece jogos prontos para o grupo jogar no evento.

A área é opcional, como Brincadeiras e Tarefas. Entra na criação, se a pessoa escolher, ou depois, em Ajustes. Com a área desligada, o evento segue sem essa parte. Área que não foi escolhida não aparece naquele evento. No modo rápido, Mini games não entra sozinho.

O app já nasce com alguns jogos. Os primeiros são **Quiz**, **Verdade ou consequência** e **Quem conhece melhor**. Outros jogos podem entrar depois, no mesmo catálogo, sem misturar com a lista de brincadeiras.

Cada jogo tem nome, uma frase curta do que é e a descrição de como jogar. Quem confirmou presença abre o jogo, lê como jogar e começa uma partida. A descrição fica visível antes de jogar e também durante a partida, para quem chegou depois.

Só quem confirmou presença vê a área e joga. Visitante sem presença não vê os jogos. Telefone de outra pessoa não aparece. Os nomes usados na partida saem da lista de presença daquele evento.

**Quiz** mostra uma pergunta e as opções. Quem está na partida escolhe uma resposta. No fim, a tela mostra o placar daquela partida. As perguntas vêm prontas no app. Dá para incluir outros conjuntos de perguntas depois.

**Verdade ou consequência** sorteia uma pessoa da lista, ou de quem entrou na partida, e oferece Verdade ou Consequência. A pessoa escolhe, o app mostra o pedido e o grupo segue a descrição de como jogar. Os pedidos vêm prontos no app. Dá para incluir outros pedidos depois.

**Quem conhece melhor** escolhe uma pessoa da lista. As outras respondem perguntas sobre ela. A pessoa escolhida diz o que está certo. No fim, a tela mostra quem acertou mais. As perguntas vêm prontas no app. Dá para incluir outras perguntas depois.

Quem organiza liga ou desliga a área. Quem confirmou pode começar uma partida. Uma partida não apaga a lista de brincadeiras e não altera compras, tarefas nem o amigo secreto. Evento Finalizado ou Cancelado deixa a área só para consulta: dá para ler como jogar, e não começa partida nova.

**Aceite:**

- A área Mini games pode ser escolhida na criação do evento e ligada ou desligada depois, em Ajustes.
- No modo rápido, a área não entra sozinha. Quem organiza liga depois, se quiser.
- Área desligada não aparece na barra, no início nem em Mais.
- Mini games e Brincadeiras são áreas diferentes. Ligar uma não liga a outra.
- A lista de brincadeiras continua com nome, link e voto. Mini games não entra nessa lista.
- Só quem confirmou presença vê Mini games. Visitante sem presença não vê os jogos.
- A área mostra o catálogo de jogos disponíveis naquele evento.
- O catálogo inicial tem Quiz, Verdade ou consequência e Quem conhece melhor.
- Cada jogo mostra o nome, uma frase curta e a descrição de como jogar.
- A descrição de como jogar aparece antes de começar a partida.
- Quem confirmou abre a descrição de novo durante a partida.
- Quem confirmou pode começar uma partida do jogo escolhido.
- No Quiz, a partida mostra a pergunta e as opções, registra a resposta de quem joga e, no fim, mostra o placar.
- Em Verdade ou consequência, a partida sorteia a pessoa, oferece Verdade ou Consequência e mostra o pedido.
- Em Quem conhece melhor, a partida escolhe uma pessoa da lista, as outras respondem e a pessoa escolhida marca o que está certo. No fim, mostra quem acertou mais.
- Os nomes da partida saem da lista de presença daquele evento.
- Telefone de outra pessoa não aparece na área.
- As perguntas e os pedidos dos três jogos iniciais já vêm no app.
- Um jogo novo pode entrar depois no catálogo, com nome, frase curta e descrição de como jogar, sem mudar a área de Brincadeiras.
- Quem organiza não precisa cadastrar os jogos iniciais para a área funcionar.
- Convidado não liga nem desliga a área.
- Com o evento Finalizado ou Cancelado, dá para ler como jogar e não começa partida nova.
- Partida de Mini games não altera brincadeiras, compras, tarefas, pagamento nem amigo secreto.

### RF-54 — Guardar as preferências de bebidas

**Prioridade:** P1  
**Status:** Pendente de verificação pelo usuário

A pessoa guarda quais bebidas toma. As preferências ficam no perfil da conta e também na participação daquele evento. O perfil guarda o que a pessoa costuma beber. O evento guarda o que ela vai beber naquela festa.

As bebidas desta versão são Cerveja, Refrigerante e Água. A pessoa pode marcar mais de uma. Também pode escrever outra bebida, num texto curto e opcional. Sem marcar, a pessoa entra no evento do mesmo jeito. O cadastro continua pedindo só telefone e nome.

Depois de entrar, a pessoa preenche as bebidas no perfil, pela home e pelo atalho em Você. Quem organiza não preenche o perfil de outra pessoa. Pessoa sem telefone não tem conta, então não guarda o perfil.

Ao confirmar presença, o evento começa com as bebidas do perfil. A pessoa corrige as bebidas daquele evento em Você. A correção no evento vale para aquela festa. A correção no perfil vale para os próximos eventos. Evento já confirmado mantém as bebidas gravadas naquela participação.

Pessoa com telefone preenche as próprias bebidas do evento. Pessoa sem telefone não abre o evento; quem organiza pode marcar as bebidas dessa pessoa naquele evento, para o churrasco.

Criança fica de fora da cerveja. Acompanhante segue a conta atual de bebidas, com a média de refrigerante e água e a porcentagem de cerveja.

O cálculo do churrasco usa essas marcas. Quem marcou cerveja entra na conta de cerveja. Adulto que ainda não marcou segue a porcentagem de cerveja do RF-23. Refrigerante e água usam quem marcou essas bebidas. Quem ainda não marcou segue a média atual. O bloco mostra quantos bebem cada bebida.

A lista de pessoas, o resumo do grupo e as notificações mostram o nome. Cada pessoa vê e corrige as próprias bebidas. Quem confirmou vê, no churrasco, quantos bebem cada bebida e as outras bebidas pedidas, com o nome de quem pediu, para a compra.

Entrar de novo no mesmo evento mantém as bebidas daquela participação. Evento Finalizado ou Cancelado deixa as bebidas só para consulta naquele evento. A conta ainda corrige o perfil para os próximos eventos.

**Aceite:**

- Depois de entrar, a pessoa abre o próprio perfil e vê as bebidas habituais.
- O perfil guarda Cerveja, Refrigerante, Água e outra bebida opcional.
- A pessoa pode marcar mais de uma bebida.
- Cerveja, Refrigerante, Água e outra bebida são opcionais.
- Sem marcar bebida, a pessoa entra no evento e no churrasco.
- O cadastro continua pedindo só telefone e nome.
- As bebidas habituais ficam na conta. O mesmo perfil aparece em outro evento da mesma pessoa.
- A home, depois de entrar, leva ao perfil.
- Você também leva ao perfil e mostra as bebidas daquele evento.
- Ao confirmar presença, o evento começa com as bebidas do perfil.
- A pessoa corrige as bebidas daquele evento em Você.
- Corrigir as bebidas do evento mantém o perfil como estava.
- Corrigir as bebidas do perfil vale para o próximo evento. Evento já confirmado mantém as bebidas daquela participação.
- Quem organiza não altera o perfil de outra pessoa.
- Pessoa com telefone preenche as próprias bebidas do evento.
- Quem organiza marca as bebidas da pessoa sem telefone naquele evento.
- Convidado não marca as bebidas de outra pessoa.
- Criança fica de fora da cerveja.
- Acompanhante segue a média atual de refrigerante e água e a porcentagem de cerveja.
- Quem marcou cerveja entra na conta de cerveja do churrasco.
- Adulto que ainda não marcou as bebidas segue a porcentagem de cerveja do RF-23.
- Quem marcou refrigerante ou água entra na conta daquela bebida.
- Quem ainda não marcou refrigerante ou água segue a média atual.
- O bloco do churrasco mostra quantos bebem cada bebida.
- A lista de pessoas não mostra as bebidas de cada um.
- O resumo do grupo não mostra as bebidas de cada um.
- A notificação não mostra as bebidas de outra pessoa.
- Telefone de outra pessoa continua oculto.
- Quem confirmou vê, no churrasco, as outras bebidas pedidas, com o nome de quem pediu.
- A pessoa vê as próprias bebidas no perfil e no evento.
- Entrar de novo no mesmo evento mantém as bebidas daquela participação.
- Visitante sem sessão não abre o perfil nem as bebidas de ninguém.
- Com o evento Finalizado ou Cancelado, as bebidas daquele evento ficam só para consulta. A conta ainda pode corrigir o perfil para os próximos eventos.
- Outra bebida aceita um texto curto. Texto vazio deixa o campo sem outra bebida.

## Requisitos não funcionais

### RNF-01 — Uso principal no celular

**Prioridade:** P0  
**Status:** Feito

A interface funciona em tela estreita. Compras e tarefas também precisam caber no celular, com ações grandes.

### RNF-02 — Sem senha e sem SMS

**Prioridade:** P0  
**Status:** Feito

O acesso do convidado não depende de senha, código ou e-mail. O telefone identifica a pessoa.

### RNF-03 — Privacidade

**Prioridade:** P0  
**Status:** Feito

As listas mostram nomes. Telefones de outras pessoas não vão para o navegador. Isso vale para presença, compras, tarefas, brincadeiras e pagamento.

### RNF-04 — Persistência

**Prioridade:** P0  
**Status:** Feito

Os dados ficam em Postgres. No desenvolvimento local, o app usa PGlite. Eventos, participantes, itens, tarefas, responsáveis, brincadeiras, votos e pagamento têm colunas próprias.

### RNF-05 — Idioma

**Prioridade:** P0  
**Status:** Feito

A interface, os erros e os textos gerados aparecem em português ou em inglês. O português do Brasil é o padrão. A escolha fica neste aparelho. No evento, muda na gaveta Mais. Antes de entrar, muda na entrada, na home, no walkthrough e na confirmação do nick. Nomes de pessoas, nomes de eventos e textos escritos pelo grupo ficam como foram digitados. A documentação do produto continua em português.

### RNF-06 — Acessibilidade básica

**Prioridade:** P0  
**Status:** Feito

Campos têm rótulo, erros usam `role="alert"` e o foco é visível. Ações repetidas, como “Eu compro”, levam no nome o item, a tarefa ou a pessoa. Carregamento e sucesso são anunciados. A gaveta leva o foco para dentro e devolve ao fechar.

**Aceite:**

- Todo campo tem rótulo. A busca de compras também, mesmo no campo compacto.
- Erro de formulário usa `role="alert"`.
- Carregamento usa `role="status"`. Sucesso no evento também.
- Ação repetida na lista inclui o nome do item, da tarefa, da brincadeira, da pessoa, da nota ou da mensagem.
- Foco aparece no teclado em link, botão, campo e resumo.
- Gaveta, menu e formulário aberto prendem o Tab e, ao fechar, devolvem o foco para quem abriu.

### RNF-07 — Feedback imediato

**Prioridade:** P0  
**Status:** Feito

Ações de envio mostram progresso. Assumir ou largar um item também precisa confirmar na hora. O progresso fica no item ou na tarefa tocada; os outros blocos seguem disponíveis.

### RNF-08 — Desempenho percebido

**Prioridade:** P1  
**Status:** Feito

A primeira abertura mostra carregamento enquanto os dados ainda não chegaram. Quando a resposta já traz a sessão ou o evento, a home e o evento aparecem direto. No evento, o início mostra o nome, o status, o que ainda falta e o que é seu, para a pessoa entender rápido o que pode fazer.

**Aceite:**

- A primeira abertura da home mostra carregamento só enquanto a sessão ainda não chegou.
- Com a sessão já na primeira resposta, a home mostra a entrada ou os eventos, sem ficar no carregamento.
- A primeira abertura do link do evento mostra carregamento só enquanto o evento ainda não chegou.
- Com o evento já na primeira resposta, a tela mostra o nome, o status e o início, ou a entrada se a pessoa ainda não confirmou presença.
- O início do evento mostra o que ainda falta e o que é seu, com atalhos para as partes ligadas.
- Presença, compras e tarefas ficam nas próprias telas. A pessoa entende o evento pelo início, sem precisar abrir tudo de uma vez.
- Ao voltar para a aba, as listas atualizam e o evento continua visível.

### RNF-09 — Estilo visual único

**Prioridade:** P0  
**Status:** Feito

O app usa claymorphism, com ícones Font Awesome. Os blocos de compras, tarefas e brincadeiras seguem o mesmo estilo. Detalhes em [design.md](./design.md).

### RNF-10 — Isolamento entre eventos

**Prioridade:** P0  
**Status:** Feito

Dados de um evento não aparecem em outro. A sessão e as consultas sempre levam o evento atual.

## Regras de negócio

1. Um telefone corresponde a uma pessoa dentro de um evento.
2. Entrar de novo com o mesmo telefone mantém o nome da conta.
3. Nome válido tem de 1 a 80 caracteres, com espaços extras removidos.
4. Telefone válido tem DDD brasileiro e 10 ou 11 dígitos no assinante.
5. Só quem confirmou presença vê presença, compras e tarefas daquele evento.
6. Quem cria o evento vira o organizador, pelo mesmo telefone da entrada.
7. Só quem organiza cria, edita e remove itens e tarefas.
8. Item de compra tem responsável por comprar.
9. Tarefa tem responsáveis por fazer. Organizar ou separar o que chegou entra como tarefa.
10. A pessoa confirmada pode assumir uma responsabilidade para si.
11. O organizador pode colocar outra pessoa confirmada como responsável e também pode tirá-la.
12. Convidado não atribui responsabilidade a outra pessoa.
13. O mesmo item ou tarefa pode ter vários responsáveis.
14. Assumir ou atribuir um papel não tira os outros responsáveis.
15. Item ou tarefa sem responsável permanece pendente e visível.
16. Nome do item é obrigatório. Quantidade e preço são opcionais.
16b. Quem confirmou pode guardar a foto da nota do que foi comprado.
17. Telefone de outra pessoa nunca entra nas listas.
18. O churrasco usa a lista de presença para calcular as compras. Adulto, criança, quem não come carne e acompanhante entram com regras diferentes.
19. Só o organizador ajusta a porcentagem de cerveja do churrasco, e o preço de cada item.
20. O total do churrasco soma preço e quantidade dos itens com a tag Churrasco.
21. Data, horário e local do evento são opcionais e aparecem no link.
22. Quem sai da lista deixa de contar no churrasco e perde as responsabilidades daquele evento.
23. O resumo do grupo mostra nomes, compras, totais e brincadeiras, sem telefone.
24. Quem confirmou pode cadastrar brincadeira e votar.
25. O link da brincadeira guarda a origem: YouTube, Instagram ou outro.
26. Cada pessoa vota uma vez em cada brincadeira.
27. Quem colocou o link ou o organizador pode remover a brincadeira.
28. O organizador pode corrigir o nome do evento e tirar outra pessoa da lista.
29. O topo do evento lista o que ainda está sem responsável.
30. O organizador define o valor por pessoa, marca quem já pagou e pode colocar o valor real de cada pagamento.
31. O organizador pode adicionar pessoa pelo nome. O telefone é opcional. Com telefone, a pessoa confirma o nick ao entrar.
32. Com valor definido, só quem organiza vê o caixa: total, o arrecadado, o que falta, o já gastou e o que ainda tem no caixa. O já gastou soma as compras feitas com preço. Quem está isento fica de fora dessa conta.
33. O organizador cadastra a chave Pix do evento para o grupo copiar.
34. O organizador pode marcar uma pessoa como isenta.
35. Quem organiza pode colocar outra pessoa com telefone para organizar o mesmo evento.
36. O evento precisa de pelo menos uma pessoa organizando.
37. O evento começa em Planejando. Quem organiza pode marcar Acontecendo, Finalizado ou Cancelado.
38. Evento Finalizado ou Cancelado fica só para consulta, até quem organiza reabrir.
39. Quem organiza pode deletar o evento, com confirmação.
40. O WhatsApp do evento fica desligado até quem organiza ligar. Cada tipo de mensagem sai só quando quem organiza dispara. O tom vale para o evento inteiro. Pessoa sem telefone não recebe. O telefone continua oculto nas listas.
41. Cada envio de WhatsApp fica no histórico do evento, com a mensagem, o nome de quem recebeu e o horário. Quem organiza consulta esse histórico. Cada membro pode recusar o WhatsApp e depois voltar a receber. A recusa vale só para essa pessoa.
42. O prazo da tarefa é opcional. Só quem organiza coloca, muda ou tira o prazo. Quem confirmou vê a data. Tarefa aberta com prazo vencido avisa que o prazo passou.
43. As bebidas habituais ficam no perfil da conta. O evento guarda as bebidas daquela festa. A pessoa corrige as próprias bebidas. Quem organiza marca as bebidas da pessoa sem telefone. Criança fica de fora da cerveja. A lista de pessoas não mostra as bebidas de cada um.

## Decisões já tomadas

- A entrada do app pede o telefone. Sem conta, pede telefone e nome.
- O app terá vários eventos.
- Cada evento tem itens de compra e tarefas.
- Item de compra é delegado para comprar. Organizar ou separar fica nas tarefas.
- Quem cria o evento vira o organizador, pelo mesmo telefone da entrada.
- Só o organizador cria itens e tarefas.
- Um item ou tarefa pode ter vários responsáveis.
- A própria pessoa pode pegar o item ou a tarefa para si.
- O organizador também pode colocar outra pessoa como responsável.
- Quantidade e preço do item são opcionais.
- O churrasco sugere quantidades pela lista de presença. O total soma os itens da lista de compras com a tag Churrasco.
- O organizador pode ajustar a porcentagem de cerveja do churrasco. A quantidade de pessoas vem da lista de presença.
- O evento pode ter data, horário e local.
- Quem confirmou pode sair da lista e copiar o resumo para o grupo.
- Quem confirmou pode cadastrar brincadeira com link e votar nas que o grupo quer fazer.
- O organizador pode corrigir o nome do evento e tirar outra pessoa da lista.
- O organizador define o valor por pessoa, marca quem já pagou e pode colocar o valor real de cada pagamento.
- O organizador pode adicionar pessoa pelo nome. O telefone é opcional. Com telefone, a pessoa confirma o nick ao entrar.
- O caixa mostra a soma dos valores pagos, o já gastou nas compras feitas e o que ainda tem no caixa. Quem está isento não entra nessa soma.
- O organizador cadastra a chave Pix do evento.
- O organizador pode marcar uma pessoa como isenta.
- Quem organiza pode colocar outra pessoa com telefone para organizar o mesmo evento.
- O evento tem status: Planejando, Acontecendo, Finalizado ou Cancelado.
- Quem organiza pode encerrar, cancelar, reabrir ou deletar o evento.
- O WhatsApp do evento usa a Evolution API. Quem organiza liga o envio, escolhe o tom do evento e dispara cada tipo de mensagem.
- Cada envio de WhatsApp fica no histórico. Cada membro pode recusar as mensagens e depois voltar a receber.
- A tarefa pode ter prazo. O prazo é opcional e só quem organiza altera.
- A pessoa guarda as bebidas no perfil e no evento. O churrasco usa essas preferências. A porcentagem de cerveja cobre o adulto que ainda não marcou as bebidas.

## Fora de escopo

- Recuperação de telefone perdido.
- Moderação de nomes ofensivos.
- Exportar listas.
- Cobrança automática, Pix ou vaquinha no app.
- Convidado criar item ou tarefa.
