-- SNJ Gestión — tabla de Notas (pestaña "Notas").
-- Correr una vez en: Supabase → SQL Editor → pegar y Run.
-- Cada nota es una fila aparte, así escribir en una nota no pisa el resto de los datos.

create table if not exists gestion_notas (
  id text primary key,
  titulo text not null default '',
  contenido text not null default '',
  autor text not null default '',
  creado timestamptz not null default now(),
  actualizado timestamptz not null default now(),
  eliminado_en timestamptz
);

alter table gestion_notas enable row level security;

drop policy if exists "notas_leer" on gestion_notas;
create policy "notas_leer" on gestion_notas
  for select using (auth.role() = 'authenticated');

drop policy if exists "notas_insertar" on gestion_notas;
create policy "notas_insertar" on gestion_notas
  for insert with check (auth.role() = 'authenticated');

drop policy if exists "notas_actualizar" on gestion_notas;
create policy "notas_actualizar" on gestion_notas
  for update using (auth.role() = 'authenticated');

-- Sin policy de DELETE: "Borrar" solo marca eliminado_en (se puede recuperar desde la base).
