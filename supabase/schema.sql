-- Ejecuta esto una sola vez en Supabase > SQL Editor.

create table if not exists public.boletas (
  id          text primary key check (id ~ '^[a-z0-9]{8}$'), -- id corto, ej. "k3x9a2bq"
  nombre      text check (char_length(nombre) <= 30),
  codigo      text not null check (codigo ~ '^[0-9a-z_]{3,90}$'),
  creada_en   timestamptz not null default now()
);

-- Permisos de la llave pública ("anon"); los proyectos nuevos de Supabase ya no los dan solos.
-- Leer, y crear llenando solo id, nombre y codigo: creada_en la pone siempre la base.
-- Sin update ni delete.
grant select on public.boletas to anon;
grant insert (id, nombre, codigo) on public.boletas to anon;

-- Row Level Security: la llave "anon" es pública, así que limitamos qué puede hacer.
alter table public.boletas enable row level security;

-- Cualquiera puede crear una boleta, solo con un id corto válido...
create policy "crear boletas" on public.boletas
  for insert to anon with check (id ~ '^[a-z0-9]{8}$');

-- ...y cualquiera puede leerla si tiene el link.
create policy "leer boletas" on public.boletas
  for select to anon using (true);

-- No hay políticas de update ni delete: nadie puede editar ni borrar boletas ajenas.

-- ---------------------------------------------------------------------------------------------------------
-- Fusible contra spam (27 nov 2026). Se puede volver a correr: no rompe nada si ya existe.
-- Si entraron 30 boletas o más en el último minuto (sumando a todo el mundo), la base rechaza la siguiente
-- con el código GP429 y /api/boletas responde 429 "intenta en un minuto". Frena igual a quien hable
-- directo con Supabase, sin pasar por la app. Para cambiar el límite, edita el 30 y vuelve a correr esto.

create index if not exists boletas_creada_en_idx on public.boletas (creada_en);
create index if not exists boletas_codigo_idx on public.boletas (codigo); -- /api/boletas busca repetidas

create or replace function public.fusible_boletas() returns trigger
language plpgsql set search_path = '' as $$
begin
  if (select count(*) from public.boletas where creada_en > now() - interval '1 minute') >= 30 then
    raise exception 'Demasiadas boletas en el último minuto' using errcode = 'GP429';
  end if;
  return new;
end $$;

drop trigger if exists fusible_boletas on public.boletas;
create trigger fusible_boletas before insert on public.boletas
  for each row execute function public.fusible_boletas();
