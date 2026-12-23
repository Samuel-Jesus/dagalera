create table if not exists pessoas (
  telefone text primary key,
  nome text not null,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

insert into pessoas (telefone, nome)
select distinct on (telefone) telefone, nome
from participantes
order by telefone, atualizado_em desc
on conflict (telefone) do nothing;

insert into pessoas (telefone, nome)
select telefone, nome
from convidados
on conflict (telefone) do nothing;
