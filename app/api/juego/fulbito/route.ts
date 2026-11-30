import { NextRequest } from "next/server";
import { db, FULBITO } from "../_db";

// Fulbito SNJ: el juego manda un resultado por jugador humano al terminar cada partido.
// Lo reporta el navegador, así que es falsificable: sirve para una tabla amistosa.

const golpes = new Map<string, number[]>();
function demasiados(ip: string) {
  const ahora = Date.now();
  const lista = (golpes.get(ip) || []).filter((t) => ahora - t < 60_000);
  lista.push(ahora);
  golpes.set(ip, lista);
  if (golpes.size > 5000) golpes.clear();
  return lista.length > 12;
}

const vacio = () => new Response(null, { status: 204 });
const entero = (v: unknown, min: number, max: number) => {
  const n = Number(v);
  return Number.isInteger(n) && n >= min && n <= max ? n : null;
};

export async function POST(req: NextRequest) {
  if (Number(req.headers.get("content-length") || 0) > 1000) return vacio();
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "?";
  if (demasiados(ip)) return vacio();

  let b: Record<string, unknown>;
  try {
    const crudo = await req.text();
    if (crudo.length > 1000) return vacio();
    b = JSON.parse(crudo);
  } catch {
    return vacio();
  }
  if (!b || typeof b !== "object" || b.v !== 1) return vacio();

  const pid = String(b.pid ?? "").slice(0, 40).replace(/[^\w-]/g, "");
  const nombre = String(b.name ?? "").replace(/[<>\u0000-\u001f]/g, "").trim().slice(0, 14);
  const goles = entero(b.goals, 0, 7);
  const gano = entero(b.win, 0, 1);
  const modo = b.mode === "online" ? "online" : b.mode === "maquina" ? "maquina" : null;
  const dif = ["", "Fácil", "Normal", "Difícil"].includes(String(b.dif ?? "")) ? String(b.dif ?? "") : null;
  const jugadores = entero(b.players, 1, 30);
  const asistencias = b.assists === undefined ? 0 : entero(b.assists, 0, 7);
  if (!pid || goles === null || gano === null || !modo || dif === null || jugadores === null || asistencias === null) return vacio();

  const cliente = db();
  if (!cliente) return vacio();
  try {
    await cliente.from(FULBITO).insert({ pid, nombre, goles, asistencias, gano: gano === 1, modo, dif, jugadores });
  } catch {}
  return vacio();
}
