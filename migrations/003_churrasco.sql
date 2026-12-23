alter table eventos add column if not exists churrasco_pessoas integer;
alter table eventos add column if not exists churrasco_bebem_cerveja integer not null default 70;
alter table eventos add column if not exists churrasco_precos text;
