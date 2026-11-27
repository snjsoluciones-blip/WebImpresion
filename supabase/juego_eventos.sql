-- Estadísticas del juego "Taller SNJ 3D" (snjsoluciones.com.ar/juego).
-- Se corre una sola vez en Supabase > SQL Editor.
-- RLS activado y sin políticas: solo el servidor (clave service_role) puede leer y escribir.

create table if not exists public.juego_eventos (
  id bigint generated always as identity primary key,
  creado timestamptz not null default now(),
  tipo text not null,
  modo text not null default 'normal',
  pid text not null,
  sid text,
  nombre text,
  slot int,
  pt int,
  estrellas int,
  plata bigint,
  mejoras int,
  local int,
  vendidos int,
  clientes int,
  logros int,
  famosos int,
  secreto boolean,
  dispositivo text,
  ancho int,
  alto int,
  idioma text,
  origen text,
  mejora text,
  t int,
  record text,
  ciudad text,
  pais text,
  navegador text
);

create index if not exists juego_eventos_creado on public.juego_eventos (creado);
create index if not exists juego_eventos_pid on public.juego_eventos (pid, creado desc);
create index if not exists juego_eventos_tabla on public.juego_eventos (tipo, modo, t);

alter table public.juego_eventos enable row level security;
