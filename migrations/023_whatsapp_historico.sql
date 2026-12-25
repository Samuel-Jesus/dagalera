alter table participantes
  add column if not exists whatsapp_recusado boolean not null default false;

create table if not exists whatsapp_envios (
  id text primary key,
  evento_id text not null references eventos(id) on delete cascade,
  participante_id text references participantes(id) on delete set null,
  destinatario_nome text not null,
  tipo text not null,
  mensagem text not null,
  enviada boolean not null,
  criado_em timestamptz not null default now()
);

create index if not exists whatsapp_envios_evento_idx
  on whatsapp_envios (evento_id, criado_em desc);
