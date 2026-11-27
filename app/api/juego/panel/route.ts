import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { db, TABLA } from "../_db";

// Datos del panel privado del juego (/juego/panel). La clave está en JUEGO_PANEL_CLAVE.

function claveOk(dada: string) {
  const real = process.env.JUEGO_PANEL_CLAVE || "";
  if (!real) return false;
  const a = Buffer.from(dada);
  const b = Buffer.from(real);
  return a.length === b.length && timingSafeEqual(a, b);
}

type Ev = {
  creado: string;
  tipo: string;
  modo: string;
  pid: string;
  nombre: string;
  pt: number | null;
  estrellas: number | null;
  mejoras: number | null;
  local: number | null;
  dispositivo: string;
  ciudad: string | null;
  pais: string | null;
  t: number | null;
  mejora: string | null;
};

const dia = (iso: string) =>
  new Date(iso).toLocaleDateString("en-CA", { timeZone: "America/Argentina/Buenos_Aires" });

export async function POST(req: NextRequest) {
  let body: { clave?: string; pid?: string } = {};
  try {
    body = await req.json();
  } catch {}
  if (!claveOk(String(body.clave || ""))) {
    return NextResponse.json({ error: "Clave incorrecta." }, { status: 401 });
  }
  const cliente = db();
  if (!cliente) return NextResponse.json({ error: "Falta conectar la base de datos." }, { status: 503 });

  const campos = "creado,tipo,modo,pid,nombre,pt,estrellas,mejoras,local,dispositivo,ciudad,pais,t,mejora";

  if (body.pid) {
    const { data } = await cliente
      .from(TABLA)
      .select(campos)
      .eq("pid", String(body.pid).slice(0, 40))
      .order("creado", { ascending: false })
      .limit(300);
    return NextResponse.json({ eventos: data || [] });
  }

  const desde = new Date(Date.now() - 60 * 86400_000).toISOString();
  const { data, error } = await cliente
    .from(TABLA)
    .select(campos)
    .gte("creado", desde)
    .order("creado", { ascending: true })
    .limit(50000);
  if (error) return NextResponse.json({ error: "No se pudo leer la base." }, { status: 500 });
  const evs = (data || []) as Ev[];

  const jugadores = new Map<
    string,
    {
      pid: string;
      nombre: string;
      primera: string;
      ultima: string;
      pt: number;
      estrellas: number;
      mejoras: number;
      local: number;
      dispositivo: string;
      ciudad: string;
      cinco: boolean;
      cotizo: boolean;
    }
  >();
  const porDia = new Map<string, { visitas: number; partidas: number }>();
  let cta = 0;

  for (const e of evs) {
    const d = dia(e.creado);
    const pd = porDia.get(d) || { visitas: 0, partidas: 0 };
    if (e.tipo === "visit") pd.visitas++;
    if (e.tipo === "start") pd.partidas++;
    porDia.set(d, pd);
    if (e.tipo === "cta") cta++;

    const j = jugadores.get(e.pid) || {
      pid: e.pid,
      nombre: "",
      primera: e.creado,
      ultima: e.creado,
      pt: 0,
      estrellas: 0,
      mejoras: 0,
      local: 1,
      dispositivo: e.dispositivo,
      ciudad: "",
      cinco: false,
      cotizo: false,
    };
    j.ultima = e.creado;
    if (e.nombre) j.nombre = e.nombre;
    // pt es el tiempo jugado de la partida guardada; nos quedamos con el mayor visto.
    j.pt = Math.max(j.pt, e.pt || 0);
    j.estrellas = Math.max(j.estrellas, e.estrellas || 0);
    j.mejoras = Math.max(j.mejoras, e.mejoras || 0);
    j.local = Math.max(j.local, e.local || 1);
    j.dispositivo = e.dispositivo || j.dispositivo;
    if (e.ciudad || e.pais) j.ciudad = [e.ciudad, e.pais].filter(Boolean).join(", ");
    if (e.tipo === "star5") j.cinco = true;
    if (e.tipo === "cta") j.cotizo = true;
    jugadores.set(e.pid, j);
  }

  const lista = [...jugadores.values()].sort((a, b) => (a.ultima < b.ultima ? 1 : -1));
  const dias = [...porDia.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1)).slice(-14);

  return NextResponse.json({
    resumen: {
      jugadores: lista.length,
      visitas: evs.filter((e) => e.tipo === "visit").length,
      partidas: evs.filter((e) => e.tipo === "start").length,
      cinco: lista.filter((j) => j.cinco).length,
      cotizar: cta,
    },
    dias: dias.map(([d, v]) => ({ dia: d, ...v })),
    jugadores: lista.slice(0, 300),
  });
}
