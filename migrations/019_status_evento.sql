alter table eventos
  add column if not exists status text not null default 'planejando';

alter table eventos
  drop constraint if exists eventos_status_check;

alter table eventos
  add constraint eventos_status_check
  check (status in ('planejando', 'acontecendo', 'finalizado', 'cancelado'));
