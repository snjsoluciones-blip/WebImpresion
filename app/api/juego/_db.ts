import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Estadísticas del juego "Taller SNJ 3D" (public/juego). Se guardan en Supabase, tabla juego_eventos.
// Necesita en el servidor: NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY (nunca expuesta al navegador).
// Si falta la clave, el juego sigue funcionando: las rutas responden sin guardar nada.

let cliente: SupabaseClient | null | undefined;

export function db(): SupabaseClient | null {
  if (cliente !== undefined) return cliente;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  cliente = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
  return cliente;
}

export const TABLA = "juego_eventos";

// Tiempo mínimo creíble (segundos) para llegar a 5 estrellas en cada modo.
export const MINIMO_T: Record<string, number> = { normal: 300, corto: 180 };

// Partidos del Fulbito SNJ (public/juego/fulbito).
export const FULBITO = "fulbito_partidos";
