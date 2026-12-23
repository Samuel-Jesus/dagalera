insert into tarefas (id, evento_id, titulo, feita, criado_em)
select
  'org-' || i.id,
  i.evento_id,
  left('Organizar ' || i.nome, 80),
  i.organizacao_feita,
  i.criado_em
from itens i
where (
    i.organizacao_feita
    or exists (
      select 1
      from item_responsaveis r
      where r.item_id = i.id and r.papel = 'organizar'
    )
  )
  and not exists (
    select 1 from tarefas t where t.id = 'org-' || i.id
  );

insert into tarefa_responsaveis (tarefa_id, participante_id)
select 'org-' || r.item_id, r.participante_id
from item_responsaveis r
where r.papel = 'organizar'
  and exists (select 1 from tarefas t where t.id = 'org-' || r.item_id)
on conflict do nothing;

delete from item_responsaveis
where papel = 'organizar';

alter table itens drop column if exists organizacao_feita;

alter table item_responsaveis drop constraint if exists item_responsaveis_papel_check;
alter table item_responsaveis
  add constraint item_responsaveis_papel_check check (papel in ('comprar'));
