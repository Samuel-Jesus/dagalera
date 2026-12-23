create table if not exists notas_compra (
  id text primary key,
  evento_id text not null references eventos(id) on delete cascade,
  nome text,
  foto bytea not null,
  foto_tipo text not null,
  criado_por text references participantes(id) on delete set null,
  criado_em timestamptz not null default now()
);

create index if not exists notas_compra_evento_idx on notas_compra (evento_id, criado_em desc);
