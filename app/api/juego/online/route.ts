import { NextResponse } from "next/server";

// Modo online del juego (/juego): le da al navegador la dirección de Supabase y la clave pública (anon),
// para usar Realtime Broadcast entre dos jugadores. Nunca devuelve la service_role.
export const dynamic = "force-dynamic";

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  if (!url || !key) return NextResponse.json({ error: "Modo online no configurado." }, { status: 503 });
  return NextResponse.json({ url, key }, { headers: { "Cache-Control": "no-store" } });
}
