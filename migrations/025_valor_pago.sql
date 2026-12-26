alter table participantes add column if not exists valor_pago numeric(10, 2);

update participantes p
set valor_pago = e.custo_por_pessoa
from eventos e
where p.evento_id = e.id
  and p.pago = true
  and p.valor_pago is null
  and e.custo_por_pessoa is not null;
