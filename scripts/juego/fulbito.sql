-- Tabla de partidos del Fulbito SNJ (una fila por jugador humano al terminar cada partido).
create table if not exists public.fulbito_partidos (
  id bigserial primary key,
  creado timestamptz not null default now(),
  pid text not null,
  nombre text not null default '',
  goles int not null default 0,
  gano boolean not null default false,
  modo text not null default 'maquina',
  dif text not null default '',
  jugadores int not null default 1
);
create index if not exists fulbito_partidos_modo_idx on public.fulbito_partidos (modo, creado desc);
-- Solo el servidor (service_role) lee y escribe: RLS activado y sin políticas públicas.
alter table public.fulbito_partidos enable row level security;

-- Asistencias (Fulbito v46)
alter table public.fulbito_partidos add column if not exists asistencias int not null default 0;
