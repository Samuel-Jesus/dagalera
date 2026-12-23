create table if not exists eventos (
  id text primary key,
  nome text not null,
  organizador_telefone text not null,
  criado_em timestamptz not null default now()
);

create table if not exists participantes (
  id text primary key,
  evento_id text not null references eventos(id) on delete cascade,
  telefone text not null,
  nome text not null,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  unique (evento_id, telefone)
);

create index if not exists participantes_evento_idx on participantes (evento_id, criado_em);
create index if not exists participantes_telefone_idx on participantes (telefone);

create table if not exists itens (
  id text primary key,
  evento_id text not null references eventos(id) on delete cascade,
  nome text not null,
  quantidade text,
  observacao text,
  compra_feita boolean not null default false,
  organizacao_feita boolean not null default false,
  criado_em timestamptz not null default now()
);

create index if not exists itens_evento_idx on itens (evento_id, criado_em);

create table if not exists item_responsaveis (
  item_id text not null references itens(id) on delete cascade,
  participante_id text not null references participantes(id) on delete cascade,
  papel text not null check (papel in ('comprar', 'organizar')),
  primary key (item_id, participante_id, papel)
);

create table if not exists tarefas (
  id text primary key,
  evento_id text not null references eventos(id) on delete cascade,
  titulo text not null,
  feita boolean not null default false,
  criado_em timestamptz not null default now()
);

create index if not exists tarefas_evento_idx on tarefas (evento_id, criado_em);

create table if not exists tarefa_responsaveis (
  tarefa_id text not null references tarefas(id) on delete cascade,
  participante_id text not null references participantes(id) on delete cascade,
  primary key (tarefa_id, participante_id)
);

insert into eventos (id, nome, organizador_telefone)
select 'evento-reveillon', 'Réveillon', c.telefone
from convidados c
where not exists (select 1 from eventos where id = 'evento-reveillon')
order by c.criado_em
limit 1;

insert into participantes (id, evento_id, telefone, nome, criado_em, atualizado_em)
select
  'p-' || c.telefone,
  'evento-reveillon',
  c.telefone,
  c.nome,
  c.criado_em,
  c.atualizado_em
from convidados c
where exists (select 1 from eventos where id = 'evento-reveillon')
  and not exists (
    select 1 from participantes p
    where p.evento_id = 'evento-reveillon' and p.telefone = c.telefone
  );
