alter table itens add column if not exists foto bytea;
alter table itens add column if not exists foto_tipo text;
alter table itens add column if not exists foto_em timestamptz;
