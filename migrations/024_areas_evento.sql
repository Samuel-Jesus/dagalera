alter table eventos
  add column if not exists area_pessoas boolean not null default true;

alter table eventos
  add column if not exists area_compras boolean not null default true;

alter table eventos
  add column if not exists area_tarefas boolean not null default true;

alter table eventos
  add column if not exists area_brincadeiras boolean not null default true;

alter table eventos
  add column if not exists area_churrasco boolean not null default true;
