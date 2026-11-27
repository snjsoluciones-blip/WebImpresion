import { NextRequest, NextResponse } from "next/server";
import { db, MINIMO_T, TABLA } from "../_db";

// Los 20 mejores tiempos hasta 5 estrellas de un modo (un tiempo por jugador).
export async function GET(req: NextRequest) {
  const modo = req.nextUrl.searchParams.get("modo") === "corto" ? "corto" : "normal";
  const cliente = db();
  if (!cliente) return NextResponse.json([]);

  const { data, error } = await cliente
    .from(TABLA)
    .select("pid,nombre,t,record")
    .eq("tipo", "star5")
    .eq("modo", modo)
    .gte("t", MINIMO_T[modo])
    .order("t", { ascending: true })
    .limit(2000);
  if (error || !data) return NextResponse.json([]);

  const vistos = new Set<string>();
  const tabla: { k: string; name: string; t: number }[] = [];
  for (const r of data) {
    if (vistos.has(r.pid)) continue;
    vistos.add(r.pid);
    tabla.push({ k: r.record || r.pid, name: r.nombre || "Sin nombre", t: r.t });
    if (tabla.length === 20) break;
  }
  return NextResponse.json(tabla, { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" } });
}
