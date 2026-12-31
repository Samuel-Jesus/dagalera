# Stacks

A stack continua enxuta: Next.js, React, TypeScript e Postgres. O produto cresce em dados e telas, sem trocar de base.

## Visão geral

| Camada | Tecnologia | Uso |
| --- | --- | --- |
| Interface | Next.js 15, React 19, TypeScript | Eventos, presença, churrasco, compras, tarefas e brincadeiras |
| Instalação | Manifesto, ícones e service worker | PWA na tela inicial, sem app nativo |
| Estilo | CSS global + `next/font` + Font Awesome | Claymorphism 1st-Pouf, ícones Font Awesome, sem biblioteca de UI |
| Dados | PostgreSQL | Eventos, pessoas, itens, notas de compra, tarefas, responsáveis, brincadeiras e votos |
| Local | PGlite | Postgres embutido em `.pglite/` quando `DATABASE_URL` está vazio |
| Driver | `pg` | Neon/Postgres com `DATABASE_URL` pooled |
| Sessão | Cookie `httpOnly` | Telefone normalizado no aparelho |

## Frontend

- **Next.js App Router** em `src/app`. A home e o evento leem a sessão e o evento no servidor, para a primeira abertura já sair com os dados.
- **React 19**.
- **TypeScript** estrito.
- **CSS próprio** em `src/app/globals.css`. Sem Tailwind, shadcn ou outra lib visual nesta versão.
- **Idioma:** português ou inglês, guardado neste aparelho em `localStorage` e no cookie `dagalera-idioma`.
- **Fontes:** Nunito nos títulos e no texto, via `next/font/google`.
- **Ícones:** Font Awesome Free, sólidos e de marca, dentro dos blobs clay.
- **PWA:** `src/app/manifest.ts`, ícones em `public/` e `src/app/`, service worker em `public/sw.js`. A instalação abre o app em tela cheia. Os dados continuam no servidor.

A navegação atual é:

| Rota | Quem usa | Função |
| --- | --- | --- |
| `/` | Qualquer pessoa | Entrar com telefone; depois ver e criar eventos |
| `/perfil` | Pessoa autenticada | Ver e corrigir as bebidas habituais da conta |
| `/conhecer` | Qualquer pessoa | Walkthrough das funcionalidades e de como usar o app |
| `/e/[id]` | Convidado e organizador | Entrar e ver presença, churrasco, compras, tarefas e brincadeiras |

A página do evento é o centro. Evitamos um painel largo e várias etapas.

## Backend

| Rota | Método | Função |
| --- | --- | --- |
| `/api/eu` | `GET` | Diz se há sessão, o nome da conta e os eventos da pessoa |
| `/api/perfil` | `GET` `PATCH` | Lê ou grava as bebidas habituais da conta |
| `/api/entrar` | `POST` | Entra com telefone se já tem conta. Com telefone e nome, cadastra e abre sessão |
| `/api/eventos` | `POST` | Cria evento com a sessão. Data, horário e local são opcionais. Também recebe as áreas e, no churrasco, os itens e a quantidade de pessoas |
| `/api/eventos/[id]` | `GET` `PATCH` `DELETE` | Devolve o evento; listas só para quem confirmou. O organizador atualiza nome, data, horário, local, as regras e as partes do evento, ou deleta o evento |
| `/api/eventos/[id]/status` | `PATCH` | Organizador muda o status: Planejando, Acontecendo, Finalizado ou Cancelado |
| `/api/eventos/[id]/whatsapp` | `GET` `PATCH` `POST` | Organizador vê destinatários, prévia das mensagens e histórico, liga o WhatsApp e o tom, ou dispara um tipo de mensagem pela Evolution API |
| `/api/eventos/[id]/whatsapp/recusa` | `PATCH` | A pessoa recusa ou volta a receber as mensagens de WhatsApp daquele evento |
| `/api/eventos/[id]/notificacoes` | `POST` | Marca as notificações da pessoa como lidas |
| `/api/push` | `GET` `PUT` `PATCH` `DELETE` | Devolve a chave pública do push; a pessoa liga, atualiza o idioma ou desliga o push deste aparelho |
| `/api/eventos/[id]/presenca` | `DELETE` | Tira a pessoa da lista e das responsabilidades |
| `/api/eventos/[id]/pagamento` | `PATCH` | Organizador define o valor por pessoa e a chave Pix |
| `/api/eventos/[id]/participantes` | `POST` | Organizador adiciona pessoa pelo nome; telefone, isento e organizar o evento são opcionais |
| `/api/eventos/[id]/participantes/[participanteId]` | `PATCH` `DELETE` | Organizador marca pagamento, isento, quem organiza ou as bebidas da pessoa sem telefone, ou tira outra pessoa da lista |
| `/api/eventos/[id]/entrar` | `POST` | Confirma presença. Com sessão, usa a conta. Sem sessão, entra com telefone ou cadastra com telefone e nome |
| `/api/eventos/[id]/nome` | `PATCH` | Atualiza o nome da pessoa autenticada |
| `/api/eventos/[id]/perfil` | `PATCH` | Atualiza criança, carne e acompanhantes da pessoa |
| `/api/eventos/[id]/bebidas` | `PATCH` | A pessoa atualiza as bebidas daquela participação |
| `/api/eventos/[id]/churrasco` | `PATCH` | Organizador ajusta a cerveja e os preços das sugestões |
| `/api/eventos/[id]/churrasco/lista` | `POST` | Organizador coloca as sugestões na lista de compras, só se ela estiver vazia |
| `/api/eventos/[id]/itens` | `POST` | Organizador cria item; quantidade, preço, observação e tags são opcionais |
| `/api/eventos/[id]/itens/[itemId]` | `PATCH` `DELETE` | Organizador edita ou remove item |
| `/api/eventos/[id]/itens/[itemId]/papel` | `POST` `DELETE` | Assume, larga ou, se organizador, atribui a compra |
| `/api/eventos/[id]/itens/[itemId]/feito` | `POST` | Marca a compra como feita |
| `/api/eventos/[id]/notas` | `POST` | Quem confirmou guarda a foto da nota da compra |
| `/api/eventos/[id]/notas/[notaId]` | `DELETE` | Quem guardou a nota ou o organizador tira a nota |
| `/api/eventos/[id]/notas/[notaId]/foto` | `GET` | Devolve a foto da nota para quem confirmou |
| `/api/eventos/[id]/tarefas` | `POST` | Organizador cria tarefa; o prazo é opcional |
| `/api/eventos/[id]/tarefas/[tarefaId]` | `PATCH` `DELETE` | Organizador edita título e prazo, ou remove tarefa |
| `/api/eventos/[id]/tarefas/[tarefaId]/papel` | `POST` `DELETE` | Assume, larga ou, se organizador, atribui a tarefa |
| `/api/eventos/[id]/tarefas/[tarefaId]/feito` | `POST` | Marca a tarefa como feita |
| `/api/eventos/[id]/brincadeiras` | `POST` | Quem confirmou cadastra brincadeira com nome e link |
| `/api/eventos/[id]/brincadeiras/[brincadeiraId]` | `DELETE` | Quem colocou o link ou o organizador remove a brincadeira |
| `/api/eventos/[id]/brincadeiras/[brincadeiraId]/voto` | `POST` `DELETE` | Registra ou tira o voto da pessoa autenticada |
| `/api/sair` | `POST` | Encerra a sessão |

Regras de apoio:

- `src/lib/telefone.ts` normaliza telefone, nome e textos opcionais.
- `src/lib/sessao.ts` lê e grava o cookie `reveillon_telefone`.
- `src/lib/idioma.ts` lê a escolha de idioma deste aparelho.
- `src/lib/pessoas.ts` grava a conta da pessoa pelo telefone.
- `src/lib/eventos.ts` consulta e grava eventos, itens, tarefas e brincadeiras.
- `src/lib/leitura-pagina.ts` monta a sessão da home e o evento da primeira abertura.
- `src/lib/brincadeiras.ts` valida o link e reconhece YouTube, Instagram ou outro.
- `src/lib/churrasco.ts` calcula quantidades sugeridas e soma o total pelos itens da lista com a tag Churrasco.
- `src/lib/acesso.ts` exige presença confirmada ou papel de quem organiza.
- `src/lib/whatsapp.ts` escolhe destinatários e monta a mensagem no tom do evento.
- `src/lib/evolution.ts` envia o texto pela Evolution API.
- `src/lib/db.ts` escolhe Postgres ou PGlite.
- `src/lib/push.ts` guarda a inscrição deste aparelho e envia o mesmo aviso do sino.

A sessão identifica a pessoa pelo telefone. As respostas das listas devolvem nome, sem telefone.

## Banco de dados

**`pessoas`**

| Coluna | Papel |
| --- | --- |
| `telefone` | Identifica a conta |
| `nome` | Nome da pessoa |
| `bebidas_marcadas` | Se a pessoa já marcou as bebidas habituais |
| `bebe_cerveja` | Se costuma beber cerveja |
| `bebe_refrigerante` | Se costuma beber refrigerante |
| `bebe_agua` | Se costuma beber água |
| `outra_bebida` | Outra bebida habitual, opcional |
| `criado_em` | Data de criação |
| `atualizado_em` | Última correção do nome |

**`eventos`**

| Coluna | Papel |
| --- | --- |
| `id` | Identificador do evento e do link |
| `nome` | Nome exibido |
| `quando_data` | Data do evento, opcional |
| `quando_hora` | Horário do evento, opcional |
| `local_evento` | Local do evento, opcional |
| `organizador_telefone` | Telefone de quem criou o evento; é o mesmo da entrada |
| `churrasco_pessoas` | Quantidade informada na criação, para montar a lista inicial; o cálculo do evento usa a lista de presença |
| `churrasco_bebem_cerveja` | Porcentagem que bebe cerveja; padrão 70 |
| `churrasco_precos` | Preços aproximados em JSON |
| `churrasco_lista_assinatura` | Assinatura do cálculo já colocado na lista de compras |
| `custo_por_pessoa` | Valor que cada pessoa confirmada paga; vazio enquanto não foi definido |
| `chave_pix` | Chave Pix do evento para o grupo copiar; CPF e CNPJ ficam só com dígitos, telefone com `+55`, e-mail e chave aleatória no formato canônico; vazia enquanto não foi cadastrada |
| `aviso` | Regras e combinados do evento; vazio enquanto o organizador não escreveu |
| `status` | `planejando`, `acontecendo`, `finalizado` ou `cancelado` |
| `whatsapp_ativo` | Se quem organiza ligou o envio de WhatsApp neste evento |
| `whatsapp_tom` | `rustico`, `brincadeira` ou `cordial`; vale para o evento inteiro |
| `area_pessoas` | Se a área Pessoas aparece neste evento |
| `area_compras` | Se a área Compras aparece neste evento |
| `area_tarefas` | Se a área Tarefas aparece neste evento |
| `area_brincadeiras` | Se a área Brincadeiras aparece neste evento |
| `area_churrasco` | Se o cálculo do churrasco aparece neste evento |
| `criado_em` | Data de criação |

**`notificacoes`**

| Coluna | Papel |
| --- | --- |
| `id` | Notificação |
| `evento_id` | Evento |
| `participante_id` | Quem recebe |
| `texto` | Frase curta, sem telefone |
| `destino` | Tela que a notificação abre |
| `lida` | Se a pessoa já abriu o sino |
| `criado_em` | Ordem |

**`push_chaves`**

| Coluna | Papel |
| --- | --- |
| `id` | Sempre `vapid` |
| `publica` | Chave pública, quando o ambiente não informa `VAPID_PUBLIC_KEY` |
| `privada` | Chave privada correspondente |
| `criado_em` | Data de criação |

**`push_inscricoes`**

| Coluna | Papel |
| --- | --- |
| `endpoint` | Inscrição deste aparelho |
| `telefone` | Conta da pessoa |
| `p256dh` | Chave pública da inscrição |
| `auth` | Segredo da inscrição |
| `idioma` | Idioma deste aparelho, para o texto do push |
| `criado_em` | Data de criação |
| `atualizado_em` | Última atualização |

**`participantes`**

| Coluna | Papel |
| --- | --- |
| `id` | Identificador público da pessoa no evento |
| `evento_id` | Evento |
| `telefone` | Pessoa, única dentro do evento; vazio quando a pessoa entra sem telefone |
| `nome` | Nome na lista |
| `perfil` | `adulto` ou `crianca` |
| `come_carne` | Se a pessoa come carne |
| `acompanhantes_adultos` | Adultos que vêm com a pessoa |
| `acompanhantes_criancas` | Crianças que vêm com a pessoa |
| `acompanhantes_sem_carne` | Acompanhantes que não comem carne |
| `pago` | Se o organizador marcou que a pessoa já pagou |
| `valor_pago` | Valor real que a pessoa pagou, quando o pagamento estiver marcado |
| `isento` | Se a pessoa não entra no caixa |
| `nome_confirmado` | Falso enquanto a pessoa adicionada ainda não confirmou o nick |
| `organizador` | Se a pessoa organiza aquele evento |
| `whatsapp_recusado` | Se a pessoa recusou as mensagens de WhatsApp daquele evento |
| `bebidas_marcadas` | Se as bebidas daquela festa já foram marcadas |
| `bebe_cerveja` | Se bebe cerveja naquela festa |
| `bebe_refrigerante` | Se bebe refrigerante naquela festa |
| `bebe_agua` | Se bebe água naquela festa |
| `outra_bebida` | Outra bebida pedida naquela festa, opcional |
| `criado_em` | Ordem de confirmação |

**`itens`**

| Coluna | Papel |
| --- | --- |
| `id` | Item de compra |
| `evento_id` | Evento |
| `nome` | O que comprar |
| `quantidade` | Opcional; o item vale mesmo sem ela |
| `preco` | Preço da unidade, opcional. Com quantidade, o total da linha é preço × quantidade |
| `observacao` | Opcional |
| `tags` | Lista JSON de tags do item; vazia no padrão |
| `compra_feita` | Compra concluída |
| `criado_em` | Ordem; o item novo aparece primeiro |

**`notas_compra`**

| Coluna | Papel |
| --- | --- |
| `id` | Nota da compra |
| `evento_id` | Evento |
| `nome` | Lugar ou nome da nota, opcional |
| `foto` | Foto do cupom ou da nota |
| `foto_tipo` | Tipo da imagem |
| `criado_por` | Quem guardou; fica vazio se a pessoa sair da lista |
| `criado_em` | Ordem |

**`item_responsaveis`**

| Coluna | Papel |
| --- | --- |
| `item_id` | Item |
| `participante_id` | Pessoa confirmada |
| `papel` | `comprar` |

A chave evita a mesma pessoa repetir o mesmo papel no mesmo item. Pessoas diferentes podem compartilhar o papel.

**`brincadeiras`**

| Coluna | Papel |
| --- | --- |
| `id` | Brincadeira |
| `evento_id` | Evento |
| `nome` | Nome da brincadeira |
| `url` | Link, único dentro do evento |
| `origem` | `youtube`, `instagram` ou `outro` |
| `criado_por` | Quem colocou o link; fica vazio se a pessoa sair da lista |
| `criado_em` | Ordem |

**`brincadeira_votos`**

| Coluna | Papel |
| --- | --- |
| `brincadeira_id` | Brincadeira |
| `participante_id` | Pessoa confirmada |

A chave evita o mesmo voto duas vezes. Se a pessoa sai da lista, o voto some.

**`tarefas`**

| Coluna | Papel |
| --- | --- |
| `id` | Tarefa |
| `evento_id` | Evento |
| `titulo` | O que fazer |
| `feita` | Tarefa concluída |
| `prazo` | Data limite, opcional. Só o organizador coloca, muda ou tira |
| `criado_em` | Ordem |

**`whatsapp_envios`**

| Coluna | Papel |
| --- | --- |
| `id` | Envio |
| `evento_id` | Evento |
| `participante_id` | Quem recebeu; fica vazio se a pessoa sair da lista |
| `destinatario_nome` | Nome de quem recebeu, sem telefone |
| `tipo` | Tipo da mensagem |
| `mensagem` | Texto enviado |
| `enviada` | Se a Evolution API aceitou o envio |
| `criado_em` | Horário |

**`tarefa_responsaveis`**

| Coluna | Papel |
| --- | --- |
| `tarefa_id` | Tarefa |
| `participante_id` | Pessoa confirmada |

A tabela antiga `convidados` permanece só para migrar listas anteriores. A migração `002_eventos.sql` cria o restante e, se houver convidados, monta o evento `Réveillon`. A migração `003_churrasco.sql` guarda pessoas, cerveja e preços do cálculo. A migração `004_presenca_churrasco.sql` guarda criança, carne, acompanhantes e a assinatura da lista. A migração `005_quando_local.sql` guarda data, horário e local do evento. A migração `006_brincadeiras.sql` guarda os links de brincadeira e os votos. A migração `007_pessoas.sql` cria a conta de cada telefone. A migração `008_pagamento.sql` guarda o valor por pessoa e quem já pagou. A migração `009_nick_pendente.sql` guarda se a pessoa já confirmou o nick. A migração `010_caixa_pix.sql` guarda a chave Pix do evento. A migração `011_isento_sem_telefone.sql` deixa o telefone opcional e guarda quem está isento. A migração `012_aviso_evento.sql` guarda as regras do evento. A migração `013_organizadores.sql` marca quem organiza cada evento. A migração `014_organizar_vira_tarefa.sql` tira o papel de organizar do item de compra e leva o que já estava atribuído para a lista de tarefas. A migração `015_foto_item.sql` guarda a foto opcional do produto. A migração `016_remover_foto_item.sql` tira essa foto do item. A migração `017_notas_compra.sql` guarda as fotos das notas do que foi comprado. A migração `018_notificacoes.sql` guarda as notificações de cada pessoa no evento. A migração `019_status_evento.sql` guarda o status do evento. A migração `020_tags_item.sql` guarda as tags do item de compra. A migração `021_preco_item.sql` guarda o preço da unidade do item. A migração `022_whatsapp_evento.sql` guarda se o WhatsApp está ligado, o tom do evento e o prazo opcional da tarefa. A migração `023_whatsapp_historico.sql` guarda a recusa de cada pessoa e o histórico de envios. A migração `024_areas_evento.sql` guarda quais partes o evento mostra: pessoas, compras, tarefas, brincadeiras e churrasco. A migração `025_valor_pago.sql` guarda o valor real de cada pagamento. A migração `026_push.sql` guarda as chaves e as inscrições de push de cada aparelho. A migração `027_bebidas.sql` guarda as bebidas habituais da conta e as bebidas de cada participação.

Migrações SQL ficam em `migrations/`. O script `scripts/migrate.mjs` lê `.env` e `.env.local`, aplica o que ainda não rodou quando existe `DATABASE_URL` e usa `DATABASE_URL_UNPOOLED` na conexão direta. Sem `DATABASE_URL`, o PGlite aplica as migrações ao abrir o banco.

## Ambiente

| Situação | Banco | Como sobe |
| --- | --- | --- |
| Desenvolvimento sem `DATABASE_URL` | PGlite em `.pglite/` | `npm run dev` |
| Com `DATABASE_URL` | Neon Postgres pooled | `npm run build` e `npm start` |

Copie `.env.example` para `.env`. `DATABASE_URL` é a conexão pooled do app. `DATABASE_URL_UNPOOLED` é a conexão direta das migrações.

O envio de WhatsApp usa a Evolution API. `EVOLUTION_API_URL` é o endereço do servidor. `EVOLUTION_API_KEY` é a chave. `EVOLUTION_INSTANCE` é o nome da instância conectada. Sem essas três variáveis, quem organiza vê que o WhatsApp ainda não está pronto e nenhuma mensagem sai.

O push usa VAPID. `VAPID_PUBLIC_KEY` e `VAPID_PRIVATE_KEY` identificam o app. `VAPID_SUBJECT` é um `mailto:` ou `https://`. Sem as chaves, o app gera um par e guarda no banco.

`cursor-app.json` declara `"database": "postgres"`.

```bash
npm install
npm run dev
npm run build
npm start
```

O `dev` padrão usa a porta `3000` em `127.0.0.1`.

## O que não entra na stack agora

- Biblioteca de componentes.
- Gerenciador global de estado.
- Autenticação com senha, OAuth ou SMS.
- ORM.
- App mobile nativo nas lojas.
- Fila, cache externo ou microserviços.
- Gateway de pagamento.

A base permanece Next.js + Postgres. O crescimento previsto é de tabelas, rotas e blocos na página do evento.
