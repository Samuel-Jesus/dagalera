alter table participantes add column if not exists perfil text not null default 'adulto';
alter table participantes add column if not exists come_carne boolean not null default true;
alter table participantes add column if not exists acompanhantes_adultos integer not null default 0;
alter table participantes add column if not exists acompanhantes_criancas integer not null default 0;
alter table participantes add column if not exists acompanhantes_sem_carne integer not null default 0;

alter table eventos add column if not exists churrasco_lista_assinatura text;
