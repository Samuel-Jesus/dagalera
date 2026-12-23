create table if not exists convidados (
  telefone text primary key,
  nome text not null,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create index if not exists convidados_criado_em_idx on convidados (criado_em);
