# Design — claymorphism

O estilo visual do app é **claymorphism**, na linguagem do [1st-Pouf](https://1st-pouf.worksonmy.dev/components): cada superfície é uma almofada. Fundo lilás, cartão branco, lábio interno, brilho no alto e sombra macia. O visual pode ser alto; o uso precisa continuar simples.

## Direção

- Formas redondas: cartão com 32px, controle com 20px, blob de ícone com canto fofo.
- Toda peça relevante tem volume: luz interna no topo, lábio interno embaixo e queda na página.
- Botão afunda no toque. Selo e badge ficam chapados.
- Cores pastel: lilás, rosa, azul, menta, amarelo e laranja.
- Texto escuro sobre pastel. Nunca branco sobre pastel.
- Tipografia Nunito, pesada nos títulos e ações.
- Ícones Font Awesome em blobs pastel, sempre com o nome da tela ou da origem ao lado.

O claymorphism aqui serve para hierarquia: o que é ação, o que é campo e o que é informação ficam óbvios. Enfeite que atrapalha leitura ou toque sai.

## Tokens

| Token | Valor | Uso |
| --- | --- | --- |
| `--papel` | `#f7f2fc` | Fundo da página |
| `--rebaixo` | `#efe8f8` | Campo, item e peça rebaixada dentro do cartão |
| `--tinta` | `#2f2548` | Texto |
| `--tinta-suave` | `#5b4e74` | Apoio em superfície clara |
| `--cartao` | `#ffffff` | Superfície do formulário, da lista e da barra |
| `--lilas` | `#c4a3f7` | Botão principal e rótulo da aba ativa |
| `--lilas-suave` | `#e6d7fb` | Própria presença |
| `--rosa` | `#ffb4d0` | Marca, erro e um dos destaques |
| `--ceu` | `#93c6ff` | Data, voto e ação compacta |
| `--menta` | `#8ee4c0` | Sucesso, selo feito e marcar feito |
| `--menta-suave` | `#d7f6ea` | Base do fundo do item ou da tarefa já feitos |
| `--manteiga` | `#ffe07a` | Botão secundário, vazio, pendência e Reabrir |
| `--ouro` | `#f0c14d` | Coroa de quem organiza |
| `--pessego` | `#ffb68e` | Blob do churrasco |
| `--vermelho` | `#ff9a9a` | Saída do caixa |
| `--raio` | `32px` | Canto do cartão |
| `--raio-mini` | `20px` | Canto de botão, campo e linha |
| `--lip` | `10px` | Espessura da almofada do cartão |
| `--espaco-2` | `0.5rem` | Folga curta entre peças do mesmo grupo |
| `--espaco-3` | `0.75rem` | Folga padrão entre texto, lista e ação |
| `--espaco-4` | `1rem` | Folga entre campos e entre blocos |
| `--toque` | `3rem` | Altura mínima de botão, resumo e aba |

Arquivo de referência: `src/app/globals.css`. Os ícones Font Awesome ficam em `src/componentes/icone-clay.tsx`. A receita de sombra segue o 1st-Pouf: `--pouf-card`, `--pouf-control`, `--pouf-blob`, `--pouf-field`, `--pouf-row` e `--pouf-vidro`.

## Tipografia

| Papel | Fonte | Tratamento |
| --- | --- | --- |
| Títulos, marca, rótulos e botões | Nunito | Peso 900 |
| Texto, ajuda, campos e lista | Nunito | Peso 700 ou 800, linha confortável |

Regras:

- Título da página em tamanho grande, sem caixa alta forçada. No celular, título, total e nome de bloco usam uma escala menor, para caber na coluna sem apertar o texto.
- Rótulo sempre visível acima do campo. Placeholder não substitui rótulo.
- Texto de ajuda em tamanho de leitura, sem cinza claro demais.
- Campo com letra de pelo menos 16px, para o celular não ampliar a página ao focar.
- Botão com verbo claro: “Entrar na lista”, “Salvar nome”, “Cancelar”.

## Layout

- Uma coluna central. Na entrada, largura máxima próxima de `28rem`. No evento, a coluna pode ir até cerca de `36rem` para caber compras e tarefas sem apertar os botões.
- Na tela Entrar, a marca fica no topo. O formulário fica no centro vertical do espaço abaixo dela.
- Espaço interno suficiente para o polegar. O ritmo usa a escala de `0.5rem`, `0.75rem` e `1rem`: o que é do mesmo grupo fica mais perto, e o bloco seguinte ganha folga.
- A página respeita a área segura do aparelho, e o conteúdo do evento termina acima da barra.
- Cartão branco, redondo e com lábio clay.
- Fundo lilás claro e liso, para o cartão branco se destacar.
- Uma almofada por bloco. Peça dentro de cartão usa o rebaixo, sem segunda caixa flutuante.
- Blocos empilhados: presenças, compras com o cálculo do churrasco, tarefas e brincadeiras. No evento, só entram os blocos das partes ligadas.
- A criação do evento usa o mesmo cartão, uma etapa por vez. O passo fica abaixo do título do cartão. Na etapa do nome, o rótulo do campo basta. Nas outras etapas, o título da etapa vem em seguida. **Criar agora** é o botão lilás. **Escolher o que vai ter** fica no rebaixo, como segunda opção. Voltar e Cancelar ficam quietos, na linha de baixo. As escolhas do que vai ter e dos alimentos do churrasco usam a opção clay de marcar.

No celular, a coluna ocupa a largura útil. No desktop, o conteúdo permanece centralizado: o app é de combinados rápidos, não de painel largo. A página cobre a área segura do aparelho. Campo focado não fica atrás da barra de baixo, e o teclado empurra o conteúdo em vez de tapar o botão. Enquanto a coluna for estreita, o caixa mostra o saldo grande e os outros valores menores na mesma linha, e a chave Pix fica com **Copiar chave** na mesma linha. O topo fica compacto: marca à esquerda, nome à direita, data à esquerda da linha seguinte. Ao rolar, a marca, o nome, a data e os ícones de aviso e notificação ficam fixos no alto, numa almofada de vidro claro no mesmo recuo e canto da barra de baixo, com pouco fosco, e o conteúdo passa por trás ainda visível. O título do evento sobe com a página e some com um fade curto assim que encontra o header do topo. Ao voltar, o nome aparece de novo com o mesmo efeito.

## Componentes

### Marca

Na home, a marca fica centralizada, só com o ícone e o nome curto do evento, sem cápsula e sem volume clay. **Seus eventos** fica menor, à esquerda, e o nome de quem entrou fica à direita, com o avatar. A frase de apoio fica abaixo, mais quieta. No evento, a marca fica discreta: só o ícone e o texto, sem cápsula, para não competir com o título.

No evento, a marca fica no canto superior esquerdo, e o nome de quem entrou fica no canto superior direito, com o avatar. O toque no nome abre **Você** num sheet que desce do topo, encostado em cima, com um espaço pequeno só nas laterais e cantos redondos embaixo. O fundo fica desfocado. Toque fora, no X ou Escape fecha. Abaixo, a data com horário e local fica à esquerda, no lugar em que estava **Meus eventos**. O aviso e o sino ficam à direita dessa linha, em botões compactos, na altura da data. Abaixo, com folga depois da faixa fixa, o nome do evento e o selo do status ficam lado a lado e centralizados, com o título menor e o selo alinhado ao meio do título. Ao rolar, esse nome some com um fade curto assim que encontra o header do topo, e reaparece do mesmo jeito ao voltar. O ícone amarelo de aviso abre as regras e o sino azul abre as notificações. O painel sai do ícone clicado, na largura da gaveta, e fica logo abaixo. As regras saem do aviso amarelo; as notificações saem do sino. A lista rola dentro do painel, não passa do canto redondo e fica perto da sombra de baixo. Nas notificações, a última linha também fica junto dessa sombra. O fundo fica desfocado. Toque fora, no X ou Escape fecha. O selo rosa no sino mostra quantas ainda não foram lidas. A notificação nova fica lilás clara. Quando a frase começa pela pessoa, o nome fica mais forte e a mensagem fica mais quieta. **Meus eventos** fica na gaveta **Mais** e volta à lista, sem tirar a pessoa da festa. Nas telas internas, **Voltar** fica na mesma barra da data e também permanece no alto ao rolar, na mesma almofada de vidro claro. A data usa o mesmo mostrador azul da home, com mês, dia e ano.

No celular, o cartão, o bloco da tarefa e a barra de baixo usam menos espaço. Título, botão e campo também ficam um pouco menores, para caber mais conteúdo sem perder o toque. O botão de opções do item fica só com o ícone, e o nome acessível continua “Opções de” mais o nome. No item de tarefa, “Eu faço” divide a linha com “Feita”. No item de compra, “Eu compro” divide a linha com “Feito” para o bloco ficar mais baixo. Quem já assumiu vê “Não vou comprar” no menu de opções, e “Feito” vai para a direita. Na lista de pessoas, o nome fica em cima, com a coroa dourada de quem organiza e **você** ao lado, e o menu fica no canto. **falta confirmar** aparece num selo amarelo. Abaixo do nome, selos mostram quantas compras e quantas tarefas a pessoa pegou. Só quem organiza vê os selos de pagamento, o valor pago e **Marcar pago**, na linha de baixo. A chave Pix ocupa a largura, com o tipo, a máscara e **Copiar chave** na mesma linha. A chave quebra se for longa. O caixa fica num bloco compacto, em linhas: No caixa e o arrecadado no topo; o saldo grande com o já gastou na mesma linha; quantas pessoas pagaram com o que falta na mesma linha. O local longo no topo cabe em até duas linhas.

### Ícone clay

Blob pastel com lábio, brilho no alto e o ícone Font Awesome um pouco acima do centro óptico. Aparece na marca, na barra, na grade de telas, nos títulos e na origem da brincadeira. Nos botões de ação, o ícone entra chapado, sem blob, sempre com o texto ao lado. O ícone nunca fica sozinho: o texto continua visível. Na brincadeira, **Remover** fica só com o ícone de lixeira, e o nome acessível continua “Remover” mais o nome da brincadeira.

### Cartão

Superfície branca, canto de 32px e sombra de almofada. Guarda o formulário ou a lista. O que mora dentro do cartão usa o rebaixo, sem outra sombra de caixa. A lista de eventos da home fica direto no fundo, cada evento numa almofada só.

### Campo

Fundo rebaixado, canto de 20px e sombra interna, como almofada. Altura mínima de toque. Foco com anel lilás. A opção de marcar, como Isento, usa a mesma almofada: caixa arredondada, lilás quando marcada e um visto escuro.

### Botão principal

Fundo lilás, texto escuro, peso 900. Toque afunda 2px e reduz o lábio. Desabilitado perde o volume e mostra progresso.

### Botão secundário

Mesma estrutura, fundo amarelo. Usado em ações de apoio, como cancelar. Em Você, as ações da conta usam o botão clay, cada uma com a cor da ação.

### Avatar

Cada pessoa aparece com um avatar clay original: rosto redondo, cabelo e roupa em tons pastel. O desenho sai do identificador da pessoa, então o mesmo nome mantém o mesmo avatar. O nome continua escrito ao lado. O avatar não substitui o texto.

### Lista

Na home, cada evento é uma almofada branca. O nome fica em destaque e o status aparece ao lado. A data vira um mostrador azul de calendário, com mês, dia e ano. Horário e local ficam em linhas de apoio. O status usa selo chapado: Planejando em azul, Acontecendo em menta, Finalizado no rebaixo e Cancelado em rosa. Notificação nova aparece num selo lilás com o texto “nova” ou “novas”. Se a pessoa ainda não pagou, abaixo do cartão aparece uma faixa amarela com o valor e **Pagar com Pix**. O nome da pessoa entra com o avatar, acima da lista. No cartão de pessoas, o título fica junto do bloco de pagamento. O caixa e a chave Pix ficam com folga entre eles, e a lista de pessoas fica com folga abaixo da chave Pix. Os cards da lista também ficam separados, para a sombra de cada um aparecer. O valor por pessoa fica no caixa, com letra menor. Quem organiza altera o valor pelo ícone de lápis, só o ícone, ao lado de por pessoa. O formulário abre num bottom sheet. Sem valor, aparece **Definir valor**. O caixa fica em menta suave. O bloco do Pix fica em lilás claro, com o símbolo e **Pix para pagar** no topo. Quem organiza altera a chave pelo ícone de lápis, só o ícone. A chave fica numa linha branca, com o tipo (CPF, CNPJ, e-mail, telefone ou chave aleatória) e a máscara, e **Copiar chave** em lilás à direita. Sem chave, quem organiza vê **Cadastrar Pix**. No formulário, a máscara entra enquanto a pessoa digita, e o tipo aparece abaixo do campo. **Adicionar pessoa** fica ao lado do título, com o ícone de mais, também no celular. **Adicionar pessoa** usa letra menor, para o título continuar em destaque. O formulário abre num bottom sheet, encostado embaixo, com um espaço pequeno só nas laterais e cantos redondos em cima e embaixo. O botão continua **Adicionar pessoa**. Toque fora, no X ou Escape fecha. Só quem organiza vê o caixa. O saldo no caixa fica grande, com o já gastou na mesma linha, em vermelho, com o ícone de saída, o rótulo e o valor. Embaixo, quantas pessoas já pagaram fica com o que falta na mesma linha, em amarelo, com o ícone de espera, o rótulo e o valor. No alto, o arrecadado aparece menor, só com o ícone de entrada e o valor, num verde mais fechado. O fundo do caixa usa a menta suave. Quando o gasto passou o arrecadado, o bloco fica amarelo. Compra feita sem preço aparece num aviso amarelo. O convidado vê o valor por pessoa e a chave Pix. **Copiar chave** fica lilás na própria linha da chave. Quando não falta nada, o bloco Falta também fica menta. Cada nome é uma almofada compacta, com a mesma sombra do cartão da própria presença e o avatar clay menor da pessoa. No celular, o nome, os selos e os botões ficam mais baixos, para caber mais gente sem perder o toque. A linha da pessoa fica no rebaixo. Quem já pagou ganha o fundo menta e o selo **Pago** com um check. Quem falta pagar fica amarelo claro e quem está isento fica azul claro. A própria presença ganha o fundo lilás claro e o selo **você**, até pagar: aí o fundo fica menta, igual ao das outras pessoas. Quem organiza mostra uma coroa dourada ao lado do nome. O toque na coroa mostra o texto Organiza. Se já pagou, o fundo e o selo **Pago** ficam iguais aos de quem não organiza. Quem ainda não confirmou o nick mostra **falta confirmar** em amarelo. Abaixo do nome, a linha diz quantas compras e quantas tarefas a pessoa pegou, em menta e azul. Quem não pegou nada não mostra essa linha. Pago fica menta, com um check no selo, falta pagar fica amarelo e isento fica azul. Quem organiza mostra uma coroa dourada ao lado do nome. O toque na coroa mostra o texto Organiza, em lilás. Pago, falta pagar e isento aparecem só para quem organiza. Na linha de baixo, o organizador vê o estado e **Marcar pago**, em menta. **Marcar pago** já registra o valor por pessoa. Depois de pago, o selo mostra o valor e abre a alteração desse valor num bottom sheet. O campo fica baixo, e **Salvar valor** e **Cancelar** ficam na mesma linha: salvar em menta e **Cancelar** menor, no rebaixo. **Desfazer** fica menor e quieto, no rebaixo. O botão de mais fica no canto da linha do nome, numa almofada compacta, com o ícone direto no botão. Ele abre um dropdown compacto, com o texto numa linha só. Marcar isento, Tornar organizador e Tirar da organização usam o azul das ações compactas e Tirar da lista usa o rosa de perigo. O nome acessível continua “Opções de” e o nome da pessoa.

### Compartilhar

A tela **Compartilhar** fica no mesmo cartão das outras áreas. Abaixo do título, uma linha quieta pede para copiar e colar no grupo. Dois blocos rebaixados separam o link e o resumo. O link fica numa linha branca, com **Copiar link** à direita. O resumo mostra o texto do grupo num quadro branco, com rolagem se ficar longo, e **Copiar resumo** no topo do bloco.

### Ajustes

A tela **Ajustes** fica no mesmo cartão das outras áreas. Abaixo do título, blocos rebaixados separam os dados, as partes, o status e a exclusão. Nome, data, horário e local usam campos mais baixos. Data e horário ficam lado a lado; o local ocupa a linha de baixo. Cada parte do evento é uma linha com o ícone clay, o nome e a marca de ligar. A parte ligada ganha o fundo lilás claro. O bloco de status acompanha a cor do selo: Planejando em azul claro, Acontecendo em menta, Finalizado no rebaixo e Cancelado em rosa. Encerrar, cancelar, reabrir e deletar pedem confirmação no próprio bloco. **Deletar evento** fica no bloco rosa, separado das outras ações.

### Mensagens

A tela **Mensagens** fica no mesmo cartão das outras áreas. O estado do WhatsApp fica numa linha rebaixada, com o texto à esquerda e o botão clay **Ligar** ou **Desligar** à direita. **Ligar** fica verde. **Desligar** fica vermelho. Ligado, o fundo fica menta suave. Desligado, o fundo fica rosa claro. Com o WhatsApp desligado, a tela mostra só o convite para ligar. Ligado, **Tom das mensagens** fica numa linha, com o dropdown do tom à direita. O botão mostra o rosto clay e o nome do tom atual. A lista abre abaixo, com Rústico, Brincadeira e Cordial, cada um com o rosto, o nome e uma frase curta. Rústico usa o rosto neutro, Brincadeira usa o rosto rindo e Cordial usa o sorriso. O tom escolhido ganha o fundo lilás claro. Toque fora ou Escape fecha a lista. **Disparar** leva o ícone clay de envio no título. Abaixo, uma linha curta e quieta diz para tocar no card e que o envio pede confirmação, sem mostrar telefone. Cada disparo fica num bloco rebaixado, com o ícone clay do tipo, o nome e quantas pessoas recebem. O toque no card vira o bloco, como um flip, e mostra a prévia da mensagem. Outro toque volta a frente. O botão **Enviar** fica à direita do texto, ainda dentro do bloco, com o ícone do WhatsApp, e não vira o card. Sem destinatário, o bloco diz o motivo e mostra o selo **Sem envio** à direita. A confirmação abre na própria linha, diz quantas pessoas recebem e não mostra telefone. Se o envio ainda não estiver pronto, o aviso fica no bloco amarelo. O histórico fica abaixo, com o ícone clay de histórico num título menor. O toque no título recolhe ou abre a lista. Cada envio fica num card rebaixado, com o nome, o tipo, o horário e se a mensagem saiu. O toque vira o card e mostra o texto que foi enviado. Sem envio, o histórico fica no rebaixo, com o mesmo ícone, a frase curta e o convite para disparar. Em Você, a pessoa recusa o WhatsApp ou volta a receber, sem ver telefone de ninguém.

### Você

**Você** abre num sheet do topo, a partir do nome no canto superior direito ou da gaveta **Mais**. O sheet desce do topo, o conteúdo rola por dentro e a correção do próprio nome continua num bottom sheet por cima. O nome fica maior, ao lado do avatar, num bloco rebaixado. Quem organiza mostra uma coroa dourada ao lado do nome. Organiza, isento e o pagamento ficam numa linha menor, com o valor ao lado. Pagamento em dia e isenção usam menta escura. Falta pagar usa âmbar escuro, e a chave Pix fica logo abaixo. O WhatsApp fica num bloco rebaixado, com uma frase curta e um botão compacto, mais baixo que os outros botões. **Não receber WhatsApp** usa rosa suave, e **Voltar a receber WhatsApp** usa menta suave. No fim do botão, um símbolo de toggle mostra se as mensagens estão ligadas. As notificações push ficam no bloco seguinte, no mesmo formato: **Ligar notificações** em menta suave e **Desligar notificações** em rosa suave. **Bebidas neste evento** e **Meus dados no churrasco** continuam recolhidos, no mesmo rebaixo. **Abrir perfil** entra nas ações da conta. As ações da conta ficam abaixo, com mais folga. Corrigir o nome fica em céu, **Não vou mais** em rosa, trocar o telefone em lilás e **Meus eventos** em amarelo. O texto continua escuro, e o botão afunda no toque. **Não vou mais** pede confirmação antes de tirar a pessoa da lista, e **Sair da lista** usa o botão principal.

### Cálculo do churrasco

Na tela de compras, o cálculo fica dentro do cartão de Compras, num bloco pêssego compacto. O toque no título recolhe o cálculo e abre de novo. Fechado, o bloco fica numa linha: o total aparece num selo rosa, e a pendência de tag ou preço aparece num selo amarelo ao lado do título. Aberto, o bloco mostra primeiro o que pede atenção: a pendência amarela, quando falta tag ou preço, e o total num bloco rosa suave. O valor fica grande à esquerda, o valor por pessoa num selo branco à direita, os itens com preço num selo menor e a nota de que isso não é o caixa dentro do mesmo bloco. A presença fica numa linha de apoio, em tinta suave. Se a lista ainda estiver vazia, o cálculo vem antes do aviso de lista vazia e mostra as quantidades sugeridas em linhas brancas, agrupadas em Carnes, Acompanhamentos, Bebidas e Carvão, gelo e sal. Cada quantidade fica num selo rebaixado. Se a lista já tiver itens, o bloco não repete uma lista paralela: o total soma preço e quantidade dos itens marcados com Churrasco. Item de Churrasco sem preço fica amarelo, no bloco e no próprio item, e o total em rosa só aparece quando já existe valor. Sem nenhum preço, o bloco não mostra R$ 0,00. A faixa amarela da pendência abre a lista filtrada. O organizador coloca as sugestões na lista só quando ela está vazia, e ajusta a cerveja num bloco branco recolhido. A quantidade de pessoas vem da lista de presença. Os preços da lista vazia ficam em duas colunas. O preço, depois da lista montada, fica no próprio item. Os campos de preço usam o mesmo tratamento dos outros campos.

### Item de compra e tarefa

Na tela de compras, o cálculo do churrasco fica dentro do cartão de Compras, depois da lista de itens. Se ainda não houver item, o cálculo sobe para antes do vazio da lista. As notas continuam abaixo, com folga depois do cartão de Compras. Cada item ou tarefa é um bloco rebaixado dentro do cartão do evento. Mostra o nome, quem está responsável e as ações “Eu compro” ou “Eu faço”. No item de compra, o nome fica em destaque, com a quantidade ao lado, o selo de feita e Opções à direita. Quantidade e **Compra feita** usam selo menor. O preço da unidade fica no verso. O toque no card vira o bloco, como um flip, e mostra o preço da unidade; outro toque volta. Botões e o menu não viram o card. Quem compra e as tags dividem a linha seguinte. As ações ficam lado a lado embaixo. Item sem comprador fica amarelo claro, e **Eu compro** assume o item. Se o evento já estiver encerrado, o selo **Quem vai?** aparece no item. Na tarefa, o bloco fica compacto: nome e pendência ficam na mesma linha, com Opções à direita, e as ações lado a lado embaixo. Quando alguém assume a tarefa, o avatar e o nome entram no lugar da pendência, um pouco menores. A pendência da tarefa leva o ícone de aviso e o estado feito leva o visto, sempre com o texto. Organizar ou separar o que chegou fica na lista de tarefas.

Na tarefa, a pendência usa o texto “Falta alguém fazer”, em selo amarelo chapado. Na lista de compras, o item sem comprador fica amarelo claro e mostra **Eu compro**; o texto **Quem vai?** fica no resumo e em **O que ainda falta**. O item já pego fica lilás claro e a compra feita fica menta suave, com a mesma sombra clay dos cards de pessoas. Tarefa feita ganha o selo menta “Feita”. Compra feita fica menta suave. O selo **Compra feita** fica branco, com o check menta, como **Pago** na lista de pessoas. Com o item ou a tarefa já feitos, o bloco mostra quem fez. “Eu compro”, “Não vou comprar”, “Eu faço”, “Não vou fazer”, Tirar e Colocar alguém saem. Quem pode desfazer vê só Reabrir, em amarelo. “Eu faço” e “Eu compro” ficam lilás e dividem a linha com “Feita” ou “Feito”, em menta. “Não vou comprar” fica no menu de opções de quem já assumiu. “Não vou fazer” fica branco, como saída. “Feito” e “Feita” ficam à direita da linha. No topo, o bloco “O que ainda falta” repete essas pendências antes das listas longas. Cada pendência é uma linha rebaixada e compacta, ainda no amarelo de pendência. Pagamento puxa para o pêssego, compras para a menta e tarefas para o azul. O número fica na tinta forte, e a frase ao lado fica na tinta suave. O ícone e o tipo ficam à esquerda; o caminho para abrir pessoas, compras ou tarefas fica à direita, na mesma linha. Embaixo vem o que falta: o número fica maior e em destaque, e a frase ao lado fica menor. Os nomes aparecem em selos de uma linha, até três, e o restante vira “e mais”. Nome longo encolhe com reticências. A linha inteira é o toque; não há botão dentro de outro botão. A lista começa pelo que ainda falta. Item novo entra no início da lista. O resumo acima diz o total, o que está sem responsável e, em Compras e Tarefas, quantos já foram feitos. O número fica maior, e o que falta fica maior ainda. A cor vai no próprio texto, igual em Compras e Tarefas: o que falta em âmbar escuro e o que está coberto em menta escura. Na tarefa, o nome fica em destaque, a pendência vem abaixo e as ações ficam menores. Responsabilidade assumida mostra o avatar e o nome. Na tarefa, isso fica na linha do nome, no lugar da pendência. No item de compra, o avatar e o nome de quem compra ficam na mesma linha das tags. O próprio nome aparece com “Você” ao lado. Ação de organizador, como “Colocar alguém”, fica visualmente secundária em relação a entrar no evento ou assumir um item. O bloco recolhido mostra uma seta para abrir. Em Compras, Tarefas e Brincadeiras, **Adicionar** é um botão clay lilás ao lado do título, com o ícone de mais, também no celular. Esse botão usa letra menor, como **Adicionar pessoa**, para o título continuar em destaque. Em Notas, **Guardar nota** usa o mesmo tamanho e o ícone da câmera, ao lado do título. O formulário abre num bottom sheet, encostado embaixo, com um espaço pequeno só nas laterais e cantos redondos embaixo. Com o teclado aberto, o sheet cola logo acima dele. O botão continua **Adicionar** ou **Guardar nota**. Toque fora, no X ou Escape fecha. Depois de salvar, o sheet fecha. Ações como copiar, salvar, editar, marcar feito, reabrir e remover também levam o ícone correspondente, junto do rótulo. No formulário do item, o nome fica numa linha e quantidade e preço da unidade ficam juntos na linha de baixo. A observação e as tags ficam recolhidas até a pessoa tocar em Adicionar observação ou Adicionar tag, textos discretos abaixo dos campos. As tags do item aparecem como selos chapados e pequenos, sem lábio, no fundo branco do card colorido. Churrasco usa o pêssego. Acima da lista, o ícone de pesquisa abre a barra ao lado. Outro toque, ou Escape, fecha e limpa a busca. A fileira de filtro fica abaixo, no rebaixo até a tag ser escolhida: a escolhida fica lilás, e Churrasco fica pêssego. No bloco, o organizador abre **Opções**, um botão compacto com o ícone de mais e o rótulo visível no desktop. Quem já assumiu a compra também abre **Opções**, com **Não vou comprar**. No celular o botão fica só com o ícone, e o nome acessível continua “Opções de” mais o nome. O menu traz Editar, Colocar alguém e Remover. Editar abre o formulário num bottom sheet. Colocar alguém abre os nomes em duas colunas, com o campo Buscar nome acima. A lista rola dentro do bloco, e Fechar fica embaixo, quieto. Remover pede confirmação. Quantidade e preço só aparecem quando foram preenchidos. Com os dois, o item mostra o preço da unidade e o total da linha.

### Notas das compras

Na tela de compras, depois da lista e do cálculo do churrasco, o bloco **Notas das compras** guarda a foto do cupom ou da nota. **Guardar nota** fica ao lado do título e abre a câmera no próprio cartão. A pessoa captura, confere a prévia e guarda. Lista vazia fica no rebaixo, com a frase e o convite para guardar a foto. Com notas, o resumo diz quantas há. Cada nota salva é um bloco rebaixado com a miniatura, o nome do lugar quando houver e quem guardou, em texto de apoio. Toque na miniatura abre a foto maior no próprio cartão. **Tirar nota** fica quieto, abaixo.

### Brincadeira

Cada brincadeira é um bloco rebaixado com o nome, o blob Font Awesome da origem e o voto. YouTube usa rosa, Instagram usa lilás e outro link usa amarelo. O selo da origem fica chapado, sem lábio. O ícone sempre vem com o nome da origem, para não depender só do desenho. O resumo acima diz o total e, se ainda faltar voto, quantas estão sem voto em âmbar escuro. Quando todas já têm voto, o total de votos fica em menta escura. A contagem de votos vai no próprio texto, com o número maior. Sem voto, esse texto fica âmbar. A mais votada ganha o fundo menta suave e a frase “Mais votada · lembrar de fazer” em menta escura. Quem ainda não votou vê **Quero essa** em lilás. **Abrir link**, **Quero essa** ou **Tirar meu voto** e **Remover** ficam na mesma linha. **Remover** fica só com o ícone, ao lado das outras ações. O toque abre a confirmação no próprio bloco. Lista vazia fica no rebaixo, com a frase e o convite para colar o link.

### Barra e grade

A barra inferior é uma almofada branca flutuante. A ordem é Início, Pessoas, Mais, Compras e Tarefas. **Mais** fica no centro, um pouco maior que as outras abas, com metade do blob para fora da barra e o rótulo logo abaixo do ícone, no mesmo espaço das outras abas. A aba ativa fica sem fundo: o rótulo ganha a cor lilás e o conjunto cresce um pouco. **Mais** abre uma gaveta acima da barra, na mesma largura dela, com Brincadeiras, Compartilhar, Mensagens, Ajustes, Você, Como funciona, Instalar o app e a escolha de idioma. **Como funciona** e **Instalar o app** ficam menores que os outros itens. Mensagens aparece só para quem organiza. No celular a gaveta ocupa a largura útil, os itens ficam com área de toque confortável e a página de trás não rola. O fundo fica desfocado. Toque fora, no X ou Escape fecha. No início do evento, se a pessoa ainda não pagou, a faixa amarela mostra o valor e **Pagar com Pix**. Em **O que é seu**, o vazio fica amarelo, diz que ainda não há compra nem tarefa e oferece **Abrir compras** e **Abrir tarefas**. Com itens, compras e tarefas ficam em grupos separados, cada um num bloco rebaixado. O cabeçalho do grupo recolhe a lista: **Minimizar** fecha e **Mostrar** abre de novo. Fechado, o grupo mostra quantas já foram feitas. O nome do item fica inteiro na linha, a quantidade e o selo **Feito** ficam alinhados à direita. A linha pendente fica branca, a quantidade usa o rebaixo lilás, e o que já foi feito ganha fundo menta suave com o selo menta. Abaixo, a grade “Abrir” usa o blob clay da tela junto do rótulo. Cada atalho tem um tom leve da própria tela. O nome fica em destaque, e o estado abaixo fica menor. Quando falta alguém ou algum item, o número aparece em destaque. Os atalhos ficam compactos e com espaço entre si, e o conteúdo do evento termina acima da barra.

### Walkthrough

O walkthrough usa a mesma coluna da entrada. Cada passo é um cartão clay, com o blob da tela, o título, a frase de uso e um exemplo rebaixado. O exemplo mostra peças do app: mostrador da data, selo de status, item com pendência, caixa e chave Pix. Os passos numerados ficam em linhas rebaixadas. Os pontos do progresso saltam para o passo, e o ponto atual fica lilás e mais largo. Continuar é o botão lilás. Voltar é amarelo. Pular e entrar fica quieto, abaixo.

### Idioma

A escolha de idioma é uma linha compacta, com a bandeira e o nome da língua: Português e English. O idioma ligado ganha o lilás do botão principal. O outro fica no rebaixo. No evento, a escolha fica na gaveta Mais, abaixo de Como funciona e de Instalar o app. Antes de entrar, ela aparece na entrada, na home, no walkthrough e na confirmação do nick.

### Mensagens

- Erro: bloco rosa com texto direto.
- Sucesso: bloco menta.
- Vazio: bloco amarelo.
- Carregando: selo branco com “Carregando…”, no centro da tela, só enquanto a home ou o evento ainda não chegaram. Com os dados já na primeira resposta, a tela aparece direto.

## Movimento

O movimento é curto e físico:

- Botão e linha afundam no toque, e o volume volta ao soltar. No computador, a peça sobe 1px ao passar o ponteiro.
- A tela e os blocos entram com um fade curto e uma subida leve. Os primeiros blocos entram um pouco depois do anterior.
- Formulário aberto no bloco, aviso, etapa da criação e bloco recolhido também entram com esse fade curto.
- Menu de opções e gaveta abrem e fecham a partir do canto de onde saem. O fundo da gaveta entra e sai com o mesmo tempo.
- O bottom sheet do formulário sobe do pé da tela e desce ao fechar.
- O card da mensagem vira com um flip curto e mostra o texto no verso.
- O card da compra com preço vira com o mesmo flip e mostra o preço da unidade no verso.
- A aba ativa, o ponto do walkthrough, o campo em foco e o item marcado mudam de cor e de forma com uma transição curta.
- O selo de carregando pulsa de leve enquanto espera.
- Sem fade longo, bounce ou parallax.

Se a pessoa preferir menos movimento, o app ainda precisa funcionar só com cor, volume e texto.

## Acessibilidade visual

- Texto escuro sobre fundo claro ou pastel.
- Foco visível em campo, botão, link e resumo.
- Área de toque mínima próxima de 48px.
- Cor nunca é o único sinal: erro e sucesso também têm texto.
- Ícone nunca substitui o rótulo. No botão, o ícone e o texto ficam juntos.

## O que evitar

- Borda preta grossa, sombra dura ou grade chapada.
- Texto branco sobre pastel.
- Cinza claro em texto importante.
- Ícone sem rótulo.
- Mais de uma ação principal na mesma tela.
- Animação que atrase o toque.
- Vidro, neon ou degradê que apague o volume da argila. O vidro fica só na almofada fixa do topo, claro e pouco fosco, com o mesmo lábio, brilho e queda das outras peças, para o conteúdo continuar legível ao rolar.
- Caixa dentro de caixa: cartão branco envolvendo outra almofada branca.

## Relação com UX

O estilo chama atenção; o fluxo continua quieto. Qualquer peça nova precisa passar neste teste:

1. Dá para entender o que fazer sem explicação extra?
2. O botão principal é o mais óbvio da tela?
3. O texto continua legível no celular, sob luz forte?
