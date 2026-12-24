alter table itens
  add column if not exists tags text not null default '[]';

update itens
set tags = '["Churrasco"]'
where observacao = 'Sugerido pelo cálculo do churrasco'
  and (tags is null or tags = '' or tags = '[]');
