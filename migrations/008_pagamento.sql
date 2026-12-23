alter table eventos add column if not exists custo_por_pessoa numeric(10, 2);
alter table participantes add column if not exists pago boolean not null default false;
