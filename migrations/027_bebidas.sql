alter table pessoas
  add column if not exists bebidas_marcadas boolean not null default false,
  add column if not exists bebe_cerveja boolean not null default false,
  add column if not exists bebe_refrigerante boolean not null default false,
  add column if not exists bebe_agua boolean not null default false,
  add column if not exists outra_bebida text;

alter table participantes
  add column if not exists bebidas_marcadas boolean not null default false,
  add column if not exists bebe_cerveja boolean not null default false,
  add column if not exists bebe_refrigerante boolean not null default false,
  add column if not exists bebe_agua boolean not null default false,
  add column if not exists outra_bebida text;
