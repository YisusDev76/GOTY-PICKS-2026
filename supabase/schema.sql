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

-- ---------------------------------------------------------------------------------------------------------
-- Ganadores (para el ranking). Se puede volver a correr: no rompe nada si ya existe.
-- Cualquiera los lee; solo los escribe quien esté en `admins`, desde /admin con su sesión (rol authenticated).
-- Para hacerte admin, una vez que hayas entrado con tu cuenta (Authentication > Users te da el id):
--   insert into public.admins values ('<tu-uuid>');

create table if not exists public.admins (
  usuario_id uuid primary key references auth.users (id) on delete cascade
);
-- Sin grants ni políticas: nadie la lee ni la edita con las llaves públicas, solo desde el SQL Editor.
alter table public.admins enable row level security;

-- security definer: lee `admins` aunque quien pregunta no tenga permiso sobre esa tabla.
create or replace function public.es_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where usuario_id = auth.uid());
$$;
revoke all on function public.es_admin() from public;
grant execute on function public.es_admin() to anon, authenticated;

-- Una fila por categoría. `categoria` y `nominado` son posiciones en src/data/ediciones/2026.ts, las mismas
-- del `codigo` de las boletas (un carácter base36, por eso 0–35). Corregir un ganador = upsert.
create table if not exists public.ganadores (
  categoria    smallint primary key check (categoria between 0 and 35),
  nominado     smallint not null check (nominado between 0 and 35),
  anunciado_en timestamptz not null default now()
);

grant select on public.ganadores to anon, authenticated;
grant insert, update, delete on public.ganadores to authenticated;
alter table public.ganadores enable row level security;

drop policy if exists "leer ganadores" on public.ganadores;
create policy "leer ganadores" on public.ganadores
  for select to anon, authenticated using (true);

drop policy if exists "admin carga ganadores" on public.ganadores;
create policy "admin carga ganadores" on public.ganadores
  for all to authenticated using (public.es_admin()) with check (public.es_admin());

-- ---------------------------------------------------------------------------------------------------------
-- Perfiles y participaciones (para el ranking, v1.4.0). Se puede volver a correr: no rompe nada si ya existe.
-- Una participación por cuenta: crear muchas boletas no sirve para subir en el ranking.
-- Aquí van solo la estructura y la lectura pública (el ranking es público). Crear y editar (solo hasta el
-- cierre, `now() < cierre` en la política) llegan con el login, que es quien las usa.

create table if not exists public.perfiles (
  id     uuid primary key references auth.users (id) on delete cascade,
  -- El nombre que sale en el ranking: 2–20 caracteres, único sin importar mayúsculas.
  alias  text not null check (char_length(alias) between 2 and 20)
);
create unique index if not exists perfiles_alias_idx on public.perfiles (lower(alias));

create table if not exists public.participaciones (
  usuario_id     uuid primary key references public.perfiles (id) on delete cascade,
  -- El mismo formato que boletas.codigo (src/lib/picks.ts): 3 caracteres por categoría.
  codigo         text not null check (codigo ~ '^[0-9a-z_]{3,90}$'),
  creada_en      timestamptz not null default now(),
  -- Desempate del ranking: quien guardó su boleta final antes.
  actualizada_en timestamptz not null default now()
);

grant select on public.perfiles, public.participaciones to anon, authenticated;
alter table public.perfiles enable row level security;
alter table public.participaciones enable row level security;

drop policy if exists "leer perfiles" on public.perfiles;
create policy "leer perfiles" on public.perfiles
  for select to anon, authenticated using (true);

drop policy if exists "leer participaciones" on public.participaciones;
create policy "leer participaciones" on public.participaciones
  for select to anon, authenticated using (true);
