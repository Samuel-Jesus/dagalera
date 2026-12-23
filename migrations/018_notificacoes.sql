create table if not exists notificacoes (
  id text primary key,
  evento_id text not null references eventos(id) on delete cascade,
  participante_id text not null references participantes(id) on delete cascade,
  texto text not null,
  destino text not null,
  lida boolean not null default false,
  criado_em timestamptz not null default now()
);

create index if not exists notificacoes_pessoa_idx
  on notificacoes (participante_id, criado_em desc);
