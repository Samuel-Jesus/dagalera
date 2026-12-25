alter table eventos
  add column if not exists whatsapp_ativo boolean not null default false;

alter table eventos
  add column if not exists whatsapp_tom text not null default 'cordial';

alter table eventos
  drop constraint if exists eventos_whatsapp_tom_check;

alter table eventos
  add constraint eventos_whatsapp_tom_check
  check (whatsapp_tom in ('rustico', 'brincadeira', 'cordial'));

alter table tarefas
  add column if not exists prazo date;
