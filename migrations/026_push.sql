create table if not exists push_chaves (
  id text primary key,
  publica text not null,
  privada text not null,
  criado_em timestamptz not null default now()
);

create table if not exists push_inscricoes (
  endpoint text primary key,
  telefone text not null references pessoas(telefone) on delete cascade,
  p256dh text not null,
  auth text not null,
  idioma text not null default 'pt',
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create index if not exists push_inscricoes_telefone_idx
  on push_inscricoes (telefone);
