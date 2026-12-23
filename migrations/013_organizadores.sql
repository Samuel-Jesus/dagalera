alter table participantes add column if not exists organizador boolean not null default false;

update participantes
set organizador = true
where telefone is not null
  and telefone in (
    select organizador_telefone
    from eventos
    where eventos.id = participantes.evento_id
  );
