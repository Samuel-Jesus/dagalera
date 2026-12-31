# UX

O app organiza um evento sem espalhar combinados no grupo. A pessoa confirma presença, vê o que falta e assume uma responsabilidade com pouco esforço.

## Princípios de uso

1. **Abrir e entender.** Em poucos segundos a pessoa sabe qual é o evento e o que pode fazer.
2. **Um caminho principal por momento.** Primeiro entrar. Depois ver os eventos. No evento, a ação é assumir ou sair.
3. **Pedir só o necessário.** Telefone identifica. Nome aparece para o grupo.
4. **Dizer o que aconteceu.** Sucesso, erro, pendência e carregamento sempre visíveis.
5. **Perdoar o formato.** Telefone com máscara, espaço ou `55` funciona.
6. **Não expor o grupo.** Listas mostram nomes. Telefone fica privado.
7. **Facilitar a volta.** Quem já entrou neste aparelho cai direto no evento.
8. **Deixar a pendência óbvia.** Item sem comprador e tarefa sem dono pedem atenção.
9. **Visual alto, esforço baixo.** Claymorphism organiza a tela; não cria passos extras.

## Jornadas

### Entrada

```text
Abrir o app
    │
    ├─ Como funciona ──► walkthrough ──► Entrar
    │
    ├─ sessão válida ──► seus eventos ──► criar evento ou abrir um link
    │
    └─ sem sessão ──► telefone ──► seus eventos
                         └─ ainda não tem conta ──► Cadastrar com telefone e nome
```

### Convidado

```text
Abrir o link do evento
    │
    ├─ sessão válida ──► entrar no evento ──► ver evento
    │                      ├─ presenças
    │                      ├─ compras: eu compro, cálculo do churrasco e guardar nota
    │                      ├─ tarefas: eu faço
    │                      └─ brincadeiras: colar link e votar
    │
    └─ sem sessão ──► telefone ──► presença confirmada ──► ver evento
                         └─ ainda não tem conta ──► Cadastrar com telefone e nome
```

Meta: confirmar presença e, se quiser, pegar um item sem perguntar no grupo.

### Organizador

```text
Entrar com telefone
    │
    ├─ criar evento
    ├─ vira organizador daquele evento
    ├─ colocar outra pessoa para organizar, se precisar
    ├─ informar data, horário e local
    ├─ compartilhar o link
    ├─ copiar o resumo para o grupo
    ├─ corrigir o nome do evento
    ├─ ajustar a cerveja do churrasco
    ├─ colocar as sugestões na lista de compras, se ela estiver vazia
    ├─ colocar preço e a tag Churrasco nos itens da lista
    ├─ cadastrar itens de compra
    ├─ cadastrar tarefas
    ├─ colocar alguém como responsável, se precisar
    ├─ adicionar pessoa com telefone e nome
    ├─ tirar alguém da lista, se não for mais
    └─ acompanhar o que ainda está sem responsável
```

Meta: montar o evento no celular e ver o que falta cobrir.

## Telas

### Entrada do app

Ordem:

1. Título: Entrar.
2. Frase curta: entre com o telefone para ver seus eventos. Quem ainda não tem conta usa Cadastrar.
3. Telefone.
4. Botão principal: Entrar.
5. Botão de apoio: Cadastrar, que pede telefone e nome.
6. Idioma, neste aparelho.
7. **Como funciona**, para abrir o walkthrough.
8. **Instalar o app**, quando o DaGalera ainda não está na tela inicial deste aparelho.

A marca fica no topo. O bloco de entrar fica no centro vertical do espaço abaixo dela. Abaixo do formulário, a pessoa escolhe o idioma e **Como funciona** abre o walkthrough. **Instalar o app** fica quieto abaixo, só enquanto o app ainda não foi colocado neste aparelho. No iPhone, o toque explica Compartilhar e Adicionar à Tela de Início. Depois de entrar, a home mostra **Seus eventos**, o nome da pessoa à direita, que abre o perfil, os eventos — cada um com nome, status, data, horário e local — e o botão Criar evento. Se a pessoa ainda não pagou e o valor já está definido, o cartão mostra quanto falta e **Pagar com Pix**, que abre o Pix do evento. Criar não pede telefone de novo. A criação anda em etapas: primeiro o nome, depois data, horário e local, que podem ficar em branco. Em seguida a pessoa cria agora, só com Pessoas, ou escolhe o que o evento vai ter: Pessoas, Compras, Tarefas, Brincadeiras e Churrasco. Churrasco liga Compras. Se marcar Churrasco, a etapa seguinte mostra os alimentos padrão, já com as carnes marcadas, e pergunta a quantidade de pessoas, que pode ficar em branco. Voltar retorna à etapa anterior. Trocar telefone fica abaixo, como ação de apoio. **Como funciona** e **Instalar o app** continuam disponíveis. Eventos em Acontecendo sobem primeiro; Cancelado fica por último.

### Walkthrough

O walkthrough apresenta o app em passos curtos, no idioma escolhido neste aparelho. Cada passo tem título, frase de uso, um exemplo da tela e o que fazer. A escolha de idioma também aparece no walkthrough. O walkthrough abre só quando a pessoa toca em **Como funciona**, na entrada, na home ou em Mais. A pessoa avança, volta ou pula. Cada passo entra com um fade curto, e o ponto atual se alarga com uma transição curta. No último passo, entra, vê seus eventos ou volta ao evento.

### Entrada do evento

Ordem:

1. Nome do evento.
2. Status do evento.
3. Data, horário e local, quando existirem.
4. Frase curta: entre com o telefone para ver o evento. Quem ainda não tem conta usa Cadastrar. Com sessão, a tela diz o nome e pede só Entrar no evento.
5. Telefone, se ainda não houver sessão.
6. Botão principal: Entrar no evento.
7. Botão de apoio: Cadastrar, que pede telefone e nome.
8. Idioma, neste aparelho.
9. **Como funciona**, para abrir o walkthrough antes de entrar.
10. **Instalar o app**, quando o DaGalera ainda não está na tela inicial deste aparelho.

Se o evento estiver Finalizado ou Cancelado, quem ainda não está na lista vê o status e não entra. Quem já estava na lista abre o evento só para consulta.

Se o organizador já colocou aquele telefone, a pessoa entra e confirma o nick antes de ver o evento.

### Evento autenticado

A página do evento tem estas partes no celular:

1. **Pessoas** — quem vai, o valor por pessoa e, para quem organiza, quem já pagou. Cada pessoa aparece com avatar e nome. Quem organiza vê **Adicionar pessoa**, com ícone de mais, ao lado do título, inclusive no celular. O botão abre o formulário num bottom sheet e continua **Adicionar pessoa**. O sheet sobe do pé da tela, encosta embaixo, deixa um espaço pequeno só nas laterais e tem cantos redondos também embaixo. Com o teclado aberto, cola logo acima dele. Por dentro, a parte de baixo tem folga para o botão não encostar no teclado. Toque fora, no X ou Escape fecha. O formulário pede o nome. O telefone é opcional. Com telefone, dá para marcar Também organiza o evento. Quem foi adicionada com telefone confirma o nick ao entrar. Sem telefone, o nome entra direto e a pessoa conta no churrasco. Com valor definido, quem organiza vê o caixa num bloco só: o saldo no caixa grande, com o já gastou na mesma linha; o arrecadado menor ao lado de No caixa, com o ícone de entrada; quantas pessoas pagaram, com o que falta na mesma linha. O já gastou soma as compras marcadas como feitas, com preço e quantidade. Compra feita sem preço fica de fora, e o caixa avisa. O que ainda tem no caixa é o arrecadado menos o já gastou. O convidado vê o valor por pessoa, sem o caixa. A chave Pix aparece numa linha própria, com o tipo e a máscara, e o toque copia a chave. Quem organiza altera pelo lápis. No formulário, CPF, CNPJ, telefone e chave aleatória ganham máscara enquanto a pessoa digita, e o tipo aparece abaixo do campo. O formulário de valor e o de Pix abrem num bottom sheet. Sem valor, quem organiza vê **Definir valor**. Quem organiza vê em cada nome pago, falta pagar ou isento. Todo mundo vê quantas compras e tarefas a pessoa pegou. A linha de quem já pagou fica menta, com um check no selo **Pago**. A de quem falta pagar fica amarela clara e a de isento fica azul clara. O próprio nome aparece com o selo **você**, no fundo lilás claro enquanto ainda não pagou. Quem já pagou usa o mesmo fundo menta e o mesmo selo **Pago**, inclusive quem organiza. Quem organiza mostra uma coroa dourada ao lado do nome. O toque na coroa mostra o texto Organiza. Quem está isento não entra no caixa. Quem ainda não confirmou o nick aparece com o selo “falta confirmar”. Quem só vê a lista encontra a coroa dourada ao lado do nome de quem organiza. O estado de pagamento fica só para quem organiza. Quem organiza marca o pagamento na linha de baixo. **Marcar pago** fica em menta e já marca o pagamento com o valor por pessoa. O selo Pago mostra o valor real. Toque nesse selo para alterar o valor, se a pessoa pagou a mais ou a menos. O formulário abre num bottom sheet: **Salvar valor** em menta e **Cancelar** quieto, na mesma linha. Depois de pago, **Desfazer** fica menor e quieto. O ícone de mais fica no canto da linha do nome e abre um dropdown compacto, com o texto numa linha só: marcar isento, tornar organizador, tirar da organização e tirar da lista. O dropdown fecha ao tocar fora ou apertar Escape.
2. **Compras** — o que precisa ser comprado, o cálculo do churrasco e as fotos das notas dessas compras. Quem organiza vê **Adicionar item**, com ícone de mais, ao lado do título, inclusive no celular. O botão abre o formulário num bottom sheet e continua **Adicionar item**. **Guardar nota** fica ao lado de Notas das compras, com o ícone da câmera, inclusive no celular, e também abre o sheet.
3. **Tarefas** — o que precisa ser feito, inclusive organizar ou separar o que chegou. Quem organiza vê **Adicionar tarefa**, com ícone de mais, ao lado do título, inclusive no celular. O botão abre o formulário num bottom sheet e continua **Adicionar tarefa**.
4. **Brincadeiras** — links com origem e votos. Quem confirmou vê **Adicionar**, com ícone de mais, ao lado do título, inclusive no celular. O nome acessível continua **Adicionar brincadeira**. O botão abre o formulário num bottom sheet e continua **Adicionar**.

No topo, a marca fica à esquerda e o nome de quem entrou fica no canto direito. O toque no nome abre **Você** num sheet que desce do topo. O fundo fica desfocado. Toque fora, no X ou Escape fecha. Abaixo, a data com horário e local fica à esquerda, e o aviso e o sino ficam à direita, em botões compactos. Essa faixa fica fixa quando a página rola, numa almofada de vidro claro e pouco fosco, e o conteúdo passa por trás ainda visível. Abaixo, com folga depois da faixa fixa, o nome do evento e o status ficam lado a lado e centralizados, sobem com a rolagem e somem com um fade curto assim que encontram o header do topo. Ao voltar, aparecem de novo com o mesmo efeito. Em seguida, se a pessoa ainda não pagou e o valor já está definido, o início mostra quanto falta e **Pagar com Pix**. Depois aparece o bloco “O que ainda falta”, com as compras e tarefas sem responsável. Em **Compartilhar**, o link e o resumo ficam em blocos separados, cada um com o botão de copiar. Em Ajustes, os dados, as partes, o status e a exclusão ficam em blocos separados. Quem organiza corrige o nome, a data, o horário e o local, liga ou desliga Pessoas, Compras, Tarefas, Brincadeiras e Churrasco, muda o status, encerra, cancela, reabre ou deleta o evento. Encerrar, cancelar, reabrir e deletar pedem confirmação no próprio bloco. O idioma deste aparelho fica na gaveta Mais, abaixo de Como funciona e de Instalar o app. A barra, o início e Mais mostram só as partes ligadas. Em **Mensagens**, o estado do WhatsApp fica numa linha, com **Ligar** ou **Desligar** à direita. **Ligar** fica verde e **Desligar** fica vermelho. Ligado, o fundo fica menta. Desligado, o fundo fica rosa. Quem organiza escolhe o tom num dropdown ao lado de **Tom das mensagens**: Rústico, Brincadeira ou Cordial. Dispara cada mensagem. O toque no card vira o bloco e mostra a prévia. O envio pede confirmação e diz quantas pessoas recebem, sem mostrar telefone. O histórico mostra o que saiu, para quem e quando. O título é menor, e o toque nele recolhe ou abre a lista. O toque no card do histórico vira e mostra o texto enviado. Em **Você**, cada pessoa pode recusar o WhatsApp e depois voltar a receber. Também pode ligar ou desligar as notificações push deste aparelho. Encerrar, cancelar e deletar pedem confirmação. **Meus eventos** fica em **Mais** e volta à lista sem tirar a pessoa da festa. O ícone de aviso abre as regras e o sino abre as notificações. O painel sai do ícone, na largura da gaveta, e fica logo abaixo. A lista rola dentro dele, não passa do canto e fica perto da sombra de baixo. Nas notificações, a última linha também fica junto dessa sombra. **Mais**, no centro da barra de baixo e com metade do ícone para fora, abre uma gaveta acima do botão, com Meus eventos, Brincadeiras, Compartilhar, Mensagens, Ajustes, Você, Como funciona, Instalar o app e o idioma. Como funciona e Instalar o app ficam menores que os outros itens. Mensagens aparece só para quem organiza. O fundo fica desfocado. Toque fora, no X ou Escape fecha. O selo do sino mostra quantas ainda não foram lidas. Abrir o sino marca como lidas. Toque numa notificação abre a tela correspondente. Quando a frase começa pela pessoa, o nome aparece mais forte que a mensagem. O organizador escreve esse texto num editor rico, com título, negrito, lista e link. Cada pendência aparece numa linha amarela, com o tipo (Pagamento, Compras ou Tarefas), o que falta, o nome do item ou da tarefa quando houver, e o caminho para a lista. A pendência de pagamento aparece só para quem organiza. Os nomes ficam em selos, para a lista ficar fácil de ler. Quem está isento não entra na pendência de pagamento. Toque na linha abre pessoas, compras ou tarefas. Em seguida, **O que é seu** agrupa as compras e as tarefas que a pessoa assumiu. Se ainda não houver nada, o bloco amarelo diz isso e leva a Compras ou Tarefas. **Minimizar** recolhe o grupo, e **Mostrar** abre de novo. Fechado, o grupo diz quantas já foram feitas. O nome do item aparece por inteiro, a quantidade fica ao lado quando existe, e o que já foi feito ganha o selo correspondente. Toque na linha abre compras ou tarefas. Abaixo, a grade Abrir mostra o estado de cada parte do evento. O nome da tela fica em destaque, e o que falta aparece com o número.

Em **Você**, o sheet desce do topo e o conteúdo rola por dentro. As bebidas daquela festa ficam recolhidas, e **Abrir perfil** leva às bebidas habituais. A correção do próprio nome abre num bottom sheet por cima. O nome fica maior, com uma coroa dourada ao lado quando a pessoa organiza, e o estado de organização e de pagamento aparece numa linha menor, com cor e com o valor ao lado. O WhatsApp fica num bloco à parte, com uma frase curta e um botão compacto e mais baixo: rosa para recusar e menta para voltar a receber. No fim do botão, o toggle mostra se as mensagens estão ligadas. As notificações push ficam no bloco seguinte, no mesmo formato: menta para ligar e rosa para desligar. O app não pede a permissão sozinho. Se o aparelho não tiver push, se a pessoa recusar ou se o iPhone ainda não estiver com o app na tela inicial, o bloco explica e o sino continua. A saída da lista, a troca de telefone e **Meus eventos** ficam como botões clay, cada um com a cor da ação, abaixo do WhatsApp, do push e dos dados do churrasco. “Não vou mais” pede confirmação antes de tirar a pessoa da lista. O organizador também pode corrigir o nome do evento e tirar outra pessoa da lista, com confirmação.

### Cálculo do churrasco

O cálculo fica dentro do cartão de Compras. Se a lista ainda estiver vazia, o cálculo aparece primeiro e mostra as quantidades sugeridas. Parte da lista de presença. Adulto come 400 g de carne e criança come 200 g. Quem não come carne entra nos acompanhamentos e nas bebidas. Acompanhante também conta.

O toque no título recolhe o cálculo e abre de novo. Fechado, o cartão fica numa linha: o total ou a pendência, como **8 sem preço**, fica ao lado do título. Se a lista já tiver itens, o bloco não monta uma lista paralela: o total soma preço e quantidade dos itens marcados. Qualquer item com essa tag atualiza a conta. Item de Churrasco sem preço aparece com o selo **Sem preço** e fica de fora da soma. Sem nenhum preço, o bloco mostra essa pendência e não destaca R$ 0,00. O toque na faixa amarela filtra a lista. O ajuste da cerveja fica recolhido em “Ajustar cálculo”. A quantidade de pessoas vem da lista de presença. Com a lista vazia, os preços desse ajuste ficam em duas colunas, e quem organiza coloca as carnes e bebidas sugeridas na lista de compras, com preço e a tag Churrasco. Com a lista já organizada, essa ação não mexe nos itens. Link antigo com `#churrasco` abre Compras.

O bloco mostra, nesta ordem:

- a pendência, quando falta tag ou preço;
- o total dos itens de churrasco, com o valor por pessoa ao lado, os itens com preço e a nota de que isso fica separado do caixa, quando já houver preço;
- a presença numa linha de apoio, com pessoas, crianças, quem não come carne e quem bebe cerveja;
- as quantidades sugeridas, só enquanto a lista estiver vazia, agrupadas e com a quantidade em selo.

O organizador diz quantos bebem cerveja. A quantidade de pessoas vem da lista de presença. O preço fica em cada item da lista. O convidado só lê o resultado.

### Bloco de compras

Cada item mostra:

- nome do item em destaque, com a quantidade ao lado e Opções à direita;
- preço da unidade no verso, quando o item tem preço: o toque no card vira o bloco, como um flip, e outro toque volta;
- selo **Compra feita** ao lado do nome, quando a compra já foi feita;
- selo **Sem preço**, quando o item tem a tag Churrasco e ainda não tem preço, também ao lado do nome se couber;
- quem compra e as tags na mesma linha, se houver; Churrasco usa o pêssego;
- observação, se houver;
- ação “Eu compro”.

Enquanto a compra ainda está aberta, quem já assumiu abre **Opções** e vê “Não vou comprar”. O organizador pode tirar alguém da compra.

Item sem ninguém fica no fundo amarelo claro, e **Eu compro** pede quem assume. O selo **Quem vai?** fica no resumo da lista e em **O que ainda falta**. Se o evento já estiver encerrado, o item mostra **Quem vai?**, porque as ações saem da tela. Item já pego fica lilás claro. Compra feita aparece com o selo branco e o check menta, como **Pago** nas pessoas, e o bloco muda o fundo para menta suave. Nesse estado o bloco mostra quem comprou. “Eu compro”, “Não vou comprar”, Tirar e Colocar alguém saem da tela. Quem pode desfazer vê só Reabrir. Depois de reabrir, as ações de assumir voltam.

Acima da lista, o resumo diz quantos itens existem, quantos estão sem comprador e quantas compras já foram feitas. O número fica maior que o texto, e o que falta fica maior ainda. Sem comprador usa a cor no próprio texto, em âmbar escuro, e zero fica em menta escura. O que já foi feito também fica em menta escura. O ícone de pesquisa abre a barra ao lado. A busca encontra nome, tag, observação ou quem compra. Outro toque no ícone, ou Escape, fecha e limpa a busca. Se houver tags, uma fileira filtra a lista: a tag escolhida fica lilás, e Churrasco fica pêssego. **Todas** volta a mostrar tudo. O que ainda falta sobe primeiro. Item novo entra no início da lista. O próprio nome aparece com “Você”, junto do avatar, na linha das tags.

O organizador vê **Opções** no item, com Editar item, Colocar alguém para comprar e Remover item. Quem já assumiu também vê **Opções**, com **Não vou comprar**. Editar abre nome, quantidade, preço, observação e tags num bottom sheet. No cadastro, **Adicionar tag** fica discreto, ao lado de **Adicionar observação**. A tag Churrasco já aparece como opção. Os itens vindos do cálculo entram com essa tag. A escolha de responsável é pelo nome da lista de presença, sem mostrar telefone. Dá para buscar o nome. Remover pede confirmação. O organizador pode marcar a compra como feita mesmo sem responsável.

Organizar ou separar um item não fica neste bloco. Isso entra como tarefa.

Na tela de compras, depois da lista e do cálculo, o bloco **Notas das compras** guarda a foto do cupom, da nota fiscal ou do comprovante. Qualquer pessoa confirmada toca em **Guardar nota**, abre a câmera e captura a foto. O nome do lugar é opcional. Com notas, o resumo diz quantas há. Toque na miniatura abre a foto maior. Quem guardou, ou quem organiza, pode tirar a nota. A lista vazia diz que ainda não há nota guardada e convida a guardar a foto.

### Bloco de tarefas

Tarefa cobre o que precisa ser feito no evento, inclusive organizar ou separar o que chegou. Cada tarefa mostra:

- o que fazer e a pendência na mesma linha;
- o prazo, quando o organizador colocou uma data;
- quem está responsável, no lugar de “Falta alguém fazer” quando alguém assume;
- ação “Eu faço”.

Tarefa sem ninguém aparece como “Falta alguém fazer”. Tarefa concluída aparece como “Feita”. Enquanto a tarefa está aberta, quem já assumiu vê “Não vou fazer”. Com a tarefa feita, o bloco mostra quem fez. “Eu faço”, “Não vou fazer”, Tirar e Colocar alguém saem da tela. Quem pode desfazer vê só Reabrir. O organizador marca a tarefa com **Feita**, na mesma linha de **Eu faço**.

Acima da lista, o resumo diz quantas tarefas existem, quantas estão sem ninguém e quantas já foram feitas. O número fica maior que o texto, e o que falta fica maior ainda. Sem ninguém usa a mesma cor de Compras, âmbar escuro no próprio texto, e o que já está coberto fica em menta escura. O nome da tarefa fica acima da pendência, e as ações ficam menores embaixo. A tarefa sem responsável sobe primeiro. O próprio nome aparece com “Você”, junto do avatar.

O organizador vê **Opções** na tarefa, com Editar tarefa, Colocar alguém e Remover tarefa. Editar corrige o texto e o prazo num bottom sheet. O prazo é opcional. Se a data já passou e a tarefa ainda não foi feita, a linha diz “Prazo passou”. A escolha é pelo nome da lista, com busca pelo nome. Também pode tirar um responsável. Remover pede confirmação. O organizador pode marcar a tarefa como feita mesmo sem responsável.

### Bloco de brincadeiras

Qualquer pessoa confirmada cola o nome e o link. O cartão mostra:

- nome da brincadeira;
- ícone e nome da origem: YouTube, Instagram ou outro link;
- quem colocou o link;
- quantos votos e quem votou;
- ação “Abrir link”;
- ação “Quero essa” ou “Tirar meu voto”.

As ações ficam na mesma linha, com **Remover** ao lado quando a pessoa pode tirar a brincadeira.

A lista começa pelas mais votadas. O resumo mostra quantas brincadeiras há e quantas ainda estão sem voto. A que tiver mais votos aparece como “Mais votada · lembrar de fazer”. Os votos aparecem no texto, com o número em destaque.

Quem colocou o link pode remover. O organizador também pode remover qualquer brincadeira. O botão fica só com o ícone de lixeira, e o nome acessível é “Remover” mais o nome. O toque não apaga na hora: o bloco pede confirmação, com **Remover brincadeira** e **Manter brincadeira**. A brincadeira sai junto com os votos.

### Área do organizador

No mesmo evento, o organizador vê ações extras:

- Corrigir o nome do evento
- Informar data, horário e local
- Mudar o status: Planejando, Acontecendo, Finalizado ou Cancelado
- Encerrar o evento
- Cancelar o evento
- Reabrir o evento
- Deletar o evento
- Ajustar o churrasco
- Colocar as sugestões na lista de compras, se ela estiver vazia
- Adicionar item
- Adicionar tarefa
- Remover qualquer brincadeira
- Colocar alguém como responsável
- Adicionar pessoa com nome e, se houver, telefone
- Colocar outra pessoa para organizar o evento
- Tirar alguém da organização, se ainda restar outra pessoa
- Marcar pessoa como isenta
- Tirar alguém da lista
- Definir o valor por pessoa
- Cadastrar a chave Pix
- Marcar quem já pagou e colocar o valor real do pagamento
- Abrir Mensagens, ligar o WhatsApp do evento, escolher o tom e disparar cada tipo
- Consultar o histórico de envios de WhatsApp
- Editar ou remover

Essas ações não aparecem para o convidado. No item, o único campo obrigatório é o nome. Quantidade e observação ficam opcionais. No formulário, o nome e a quantidade ficam lado a lado. A observação só aparece depois de **Adicionar observação**. Quantidade só aparece na lista quando foi preenchida.

## Estados

### Carregando

Mostra que o app está abrindo a home ou o evento. O selo “Carregando…” fica no centro da tela e pulsa de leve, só enquanto os dados ainda não chegaram. Quando a primeira resposta já traz a sessão ou o evento, a tela aparece direto: na home, a entrada ou os eventos; no evento, o nome, o status e o início, com o que ainda falta e o que é seu. Depois, a tela e os blocos entram com um fade curto. Trocar de tela repete essa entrada. Menu, gaveta e etapa da criação também entram e saem com esse tempo curto. Evita formulário piscando para quem já estava autenticado. Ao voltar para a aba, as listas atualizam e o evento continua visível. Ao tocar numa ação, só aquele item, tarefa, pessoa, brincadeira, nota ou formulário espera a confirmação. Os outros continuam livres. Entrar, confirmar nick e criar evento esperam só o próprio envio.

### Vazio

- Ninguém confirmou ainda.
- Nenhum item de compra ainda.
- Nenhuma tarefa ainda.
- Nenhuma brincadeira ainda. Cole um link e vote nas que o grupo quer lembrar de fazer.
- Nenhuma nota guardada ainda. Guarde a foto da nota do que foi comprado. Quem confirmou presença pode ver.
- Você ainda não assumiu compra ou tarefa. O bloco leva a Compras e Tarefas.

Lista vazia não some. A frase explica o estado.

### Pendente

Tarefa sem responsável mostra o texto **Falta alguém fazer**. Compra sem comprador fica no fundo amarelo e oferece **Eu compro**; o resumo da lista e **O que ainda falta** usam o texto **Quem vai?**. No topo, cada pendência diz o tipo, o que falta e para onde ir. O número do que falta aparece maior que o restante do texto. Cada tipo usa um tom próprio sobre o amarelo de pendência. A linha fica compacta, e o nome longo no selo cabe em uma linha.

### Sucesso

- Presença confirmada.
- Você vai comprar gelo.
- Você ficou com a tarefa de buscar o som.
- Você ficou com a tarefa de separar as cadeiras.
- Ana vai comprar o gelo.
- Nome atualizado.

### Erro

Mensagens no idioma escolhido, perto da ação:

- Telefone inválido: pedir DDD e número.
- Nome vazio: pedir o nome.
- Falha de rede: pedir para tentar de novo.
- Sessão expirada: voltar à entrada.
- Ação de organizador sem permissão: dizer que só quem organiza pode fazer isso.

## Textos

Tom: próximo, curto, de combinado. Sem termo interno. A tabela mostra o português. Com o inglês escolhido, o app usa o mesmo sentido.

| Situação | Texto recomendado |
| --- | --- |
| Entrada do app | Entrar |
| Entrada do evento | Entrar no evento |
| Cadastro | Cadastrar |
| Apoio na entrada | Entre com o telefone para ver seus eventos. |
| Abrir o walkthrough | Como funciona |
| Avançar o walkthrough | Continuar |
| Pular o walkthrough | Pular e entrar |
| Apoio no cadastro | Informe o telefone e o nome que deve aparecer na lista. |
| Já entrou no link | Você entra como Ana. |
| Ajuda do telefone | Pode digitar com DDD. Não precisa de senha. |
| Sucesso na primeira vez | Presença confirmada. |
| Sucesso na volta | Você já está na lista. |
| Sair da lista | Não vou mais |
| Confirmar saída | Sair da lista |
| Resumo | Copiar resumo |
| Nome do evento | Salvar nome do evento |
| Tirar outra pessoa | Tirar da lista |
| Valor por pessoa | Salvar valor |
| Organizador adiciona pessoa | Adicionar pessoa |
| Pessoa também organiza | Também organiza o evento |
| Tornar organizador | Tornar organizador |
| Tirar da organização | Tirar da organização |
| Coroa de quem organiza | Organiza |
| Pessoa confirma o nome da lista | Confirmar nick |
| Marcar pagamento | Marcar pago |
| Valor pago da pessoa | Toque no selo Pago |
| Pagamento feito | Pago |
| Sem cobrança | Isento |
| Topo de pendências | O que ainda falta |
| Caminho da pendência de pagamento | Abrir a lista de pessoas |
| Caminho da pendência de compras | Abrir compras |
| Caminho da pendência de tarefas | Abrir tarefas |
| Compras | Eu compro |
| Tarefa | Eu faço |
| Sem comprador | Quem vai? |
| Sem tarefa | Falta alguém fazer |
| Organizador cria item | Adicionar item |
| Organizador cria tarefa | Adicionar tarefa |
| Nova brincadeira | Adicionar brincadeira |
| Votar | Quero essa |
| Tirar voto | Tirar meu voto |
| Abrir o vídeo ou post | Abrir link |
| Mais votada | Mais votada · lembrar de fazer |
| Organizador atribui | Colocar alguém |
| Organizador edita item | Salvar item |
| Organizador edita tarefa | Salvar tarefa |
| Menu do bloco | Opções |
| Quantidade | Quantidade (opcional) |
| Guardar foto da nota | Guardar nota |
| Abrir a câmera da nota | Tirar foto da nota |
| Capturar a foto da nota | Capturar foto |
| Lugar da nota | De onde é a nota (opcional) |
| Trocar telefone | Entrar com outro telefone |
| Abrir o perfil | Perfil |
| Salvar as bebidas | Salvar bebidas |
| Notificações | Notificações |
| Sem notificação | Nenhuma notificação ainda. |
| Ligar o push | Ligar notificações |
| Desligar o push | Desligar notificações |
| Status inicial | Planejando |
| Evento no dia | Acontecendo |
| Encerrar | Encerrar evento |
| Confirmar encerramento | Confirmar encerramento |
| Cancelar o evento | Cancelar evento |
| Confirmar cancelamento | Confirmar cancelamento |
| Reabrir | Reabrir evento |
| Deletar | Deletar evento |
| Confirmar exclusão | Confirmar exclusão |
| Evento encerrado | Este evento foi encerrado. |
| Evento cancelado | Este evento foi cancelado. |

Evitar:

- “Autenticar”, “assign”, “owner”, “submit”.
- Explicar normalização técnica do `55` na tela principal.
- Culpar a pessoa no erro.
- Dois botões principais competindo no mesmo cartão.

## Microinterações

- Assumir um item é um toque. Não abre formulário.
- O nome da pessoa entra na lista na hora.
- Sair de uma responsabilidade também é um toque, com o estado atualizado.
- “Colocar alguém” abre a lista de nomes já confirmados, em duas colunas. Dá para buscar o nome. A lista rola no próprio bloco, e Fechar fica embaixo. O organizador toca no nome e pronto.
- Botão em envio troca o texto e não aceita segundo toque.
- Campo com erro mantém o que foi digitado.
- Não há modal para confirmar presença nem para pegar um item.

## Celular

- Uma coluna.
- Blocos empilhados: presenças, compras com o cálculo do churrasco, tarefas, brincadeiras.
- No celular, título, botão e campo ficam um pouco menores. Ações de assumir continuam fáceis de tocar, sem ocupar a tela. O texto de ajuda fica perto do campo, e o botão ganha folga depois da ajuda. Ao rolar, a faixa da marca, do nome, da data e dos ícones continua visível no alto, numa almofada de vidro claro e pouco fosco.
- Nome da pessoa, selos e ações da lista cabem sem apertar o polegar. No celular, cada pessoa fica numa linha mais baixa, com avatar, selos e botões menores. O caixa quebra em linhas no celular. A chave Pix fica na largura, com **Copiar chave** na mesma linha, e a chave quebra se for longa. O cálculo do churrasco fica compacto: a presença e as quantidades cabem em selos, e o total fica mais baixo.
- Campo focado permanece visível acima da barra e do teclado. O toque no campo não amplia a página. O bottom sheet do formulário acompanha o teclado e fica logo acima dele.
- A página respeita o recorte da câmera e a barra de gestos do aparelho.
- Organizador adiciona item ou tarefa sem sair do evento.
- Ação rara, como trocar telefone, fica longe do botão principal.

Se a página ficar longa, o topo pode ter atalhos “Presenças”, “Compras”, “Tarefas” e “Brincadeiras” para rolar até o bloco. Isso é apoio, não uma navegação complicada.

## Acessibilidade

- `lang="pt-BR"` ou `en`, conforme o idioma deste aparelho.
- Todo campo com `label`. A busca de compras usa o rótulo associado ao campo compacto.
- Erro com `role="alert"`.
- Carregamento e sucesso com `role="status"`.
- Botão com nome acessível igual ao texto visível.
- “Eu compro gelo” é melhor para leitor de tela do que só “Eu compro”, quando houver vários itens. O mesmo vale para Feito, Reabrir, Eu faço, Quero essa, Abrir link e as outras ações que se repetem na lista.
- Contraste alto, foco visível, toque grande.
- Gaveta aberta recebe o foco. Tab circula dentro dela. Ao fechar, o foco volta para o botão que abriu.
- Pendência escrita em texto.

## Checklist de uma tela nova

1. A pessoa entende a tela sem manual?
2. Existe uma ação principal clara?
3. Dá para ver o que ainda está sem responsável?
4. O erro diz como resolver?
5. O sucesso confirma o resultado?
6. Dá para usar só com o polegar?
7. Telefone de outra pessoa continua oculto?
8. Convidado não vê ação de organizador?
9. O visual segue o claymorphism, com ícones Font Awesome rotulados, sem perder leitura?

## Melhorias de UX ainda abertas

1. Mensagem de presença confirmada depois de entrar.
2. Resumo de pendências no topo do evento.
3. Atalhos para presenças, compras e tarefas.
4. Atualizar o evento ao voltar para a aba.
5. Marcar item ou tarefa como feito, quando esse requisito entrar.
