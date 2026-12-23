create table if not exists brincadeiras (
  id text primary key,
  evento_id text not null references eventos(id) on delete cascade,
  nome text not null,
  url text not null,
  origem text not null check (origem in ('youtube', 'instagram', 'outro')),
  criado_por text references participantes(id) on delete set null,
  criado_em timestamptz not null default now()
);

create index if not exists brincadeiras_evento_idx on brincadeiras (evento_id, criado_em);
create unique index if not exists brincadeiras_evento_url_idx on brincadeiras (evento_id, lower(url));

create table if not exists brincadeira_votos (
  brincadeira_id text not null references brincadeiras(id) on delete cascade,
  participante_id text not null references participantes(id) on delete cascade,
  primary key (brincadeira_id, participante_id)
);
