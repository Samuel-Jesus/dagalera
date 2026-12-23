alter table participantes alter column telefone drop not null;
alter table participantes add column if not exists isento boolean not null default false;
