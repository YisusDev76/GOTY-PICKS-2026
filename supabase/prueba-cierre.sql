-- Prueba del cierre de participaciones. Córrela entera en el SQL Editor: termina en ROLLBACK, no cambia nada.
-- Antes: reemplaza <tu-uuid> por tu id (Authentication > Users) y guarda tu boleta una vez desde la app.
-- Se espera: el primer UPDATE afecta 1 fila (abierto) y el segundo 0 filas (cerrado: RLS lo esconde).
-- El INSERT con un id ajeno tiene que fallar con "new row violates row-level security policy".

begin;

select set_config('request.jwt.claims', '{"sub":"543eea60-7d41-4495-9008-f445911ad233","role":"authenticated"}', true);
set local role authenticated;

-- 1) Abierto: tu propia fila se puede editar.
update public.participaciones set codigo = codigo where usuario_id = '543eea60-7d41-4495-9008-f445911ad233' returning 'abierto: 1 fila' as resultado;

-- 2) Cerrado: se adelanta el cierre (solo dentro de esta transacción) y el mismo UPDATE ya no toca nada.
reset role;
create or replace function public.cierre_participaciones() returns timestamptz
language sql immutable set search_path = '' as $$ select '2000-01-01 00:00:00+00'::timestamptz; $$;
set local role authenticated;
update public.participaciones set codigo = codigo where usuario_id = '543eea60-7d41-4495-9008-f445911ad233' returning 'ERROR: cerrado y aun así editó' as resultado;

rollback;

-- 3) Fila ajena (aparte, porque el error aborta la transacción): tiene que fallar.
begin;
select set_config('request.jwt.claims', '{"sub":"543eea60-7d41-4495-9008-f445911ad233","role":"authenticated"}', true);
set local role authenticated;
insert into public.perfiles (id, alias) values ('00000000-0000-0000-0000-000000000000', 'impostor');
rollback;
