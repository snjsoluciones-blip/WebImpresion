import { NextResponse } from "next/server";
import { db, FULBITO } from "../../_db";

// Goleadores del Fulbito SNJ: solo partidos online (contra la máquina no cuenta), últimos 90 días.
export async function GET() {
  const cliente = db();
  if (!cliente) return NextResponse.json([]);
  const desde = new Date(Date.now() - 90 * 86400_000).toISOString();
  const { data, error } = await cliente
    .from(FULBITO)
    .select("pid,nombre,goles,asistencias,gano,creado")
    .eq("modo", "online")
    .gte("creado", desde)
    .order("creado", { ascending: false })
    .limit(5000);
  if (error || !data) return NextResponse.json([]);

  const por = new Map<string, { name: string; goals: number; assists: number; wins: number; played: number }>();
  for (const r of data) {
    const j = por.get(r.pid) || { name: r.nombre || "Sin nombre", goals: 0, assists: 0, wins: 0, played: 0 };
    j.goals += r.goles;
    j.assists += r.asistencias || 0;
    j.wins += r.gano ? 1 : 0;
    j.played += 1;
    por.set(r.pid, j);
  }
  const tabla = [...por.values()].sort((a, b) => b.goals - a.goals || b.assists - a.assists || b.wins - a.wins).slice(0, 20);
  return NextResponse.json(tabla, { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" } });
}
