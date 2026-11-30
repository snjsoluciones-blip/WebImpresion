import { NextRequest } from "next/server";
import { db, TABLA } from "../_db";

const TIPOS = new Set(["visit", "start", "ping", "buy", "star5", "cta", "ad", "exit"]);

// Límite simple por IP (por instancia del servidor): 40 eventos por minuto.
const golpes = new Map<string, number[]>();
function demasiados(ip: string) {
  const ahora = Date.now();
  const lista = (golpes.get(ip) || []).filter((t) => ahora - t < 60_000);
  lista.push(ahora);
  golpes.set(ip, lista);
  if (golpes.size > 5000) golpes.clear();
  return lista.length > 40;
}

const txt = (v: unknown, max: number) => String(v ?? "").slice(0, max);
const num = (v: unknown, min: number, max: number) => {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : null;
};
const id = (v: unknown) => txt(v, 40).replace(/[^\w-]/g, "");

function decodificar(v: string | null) {
  if (!v) return null;
  try {
    return decodeURIComponent(v).slice(0, 60);
  } catch {
    return v.slice(0, 60);
  }
}

const vacio = () => new Response(null, { status: 204 });

export async function POST(req: NextRequest) {
  const largo = Number(req.headers.get("content-length") || 0);
  if (largo > 4000) return vacio();

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "?";
  if (demasiados(ip)) return vacio();

  let b: Record<string, unknown>;
  try {
    const crudo = await req.text();
    if (crudo.length > 4000) return vacio();
    b = JSON.parse(crudo);
  } catch {
    return vacio();
  }
  if (!b || typeof b !== "object") return vacio();

  const tipo = txt(b.type, 10);
  const pid = id(b.pid);
  if (!TIPOS.has(tipo) || !pid) return vacio();

  const cliente = db();
  if (!cliente) return vacio();

  const fila = {
    tipo,
    modo: b.mode === "corto" ? "corto" : "normal",
    pid,
    sid: id(b.sid),
    nombre: txt(b.name, 16).trim(),
    slot: num(b.slot, 0, 9),
    pt: num(b.pt, 0, 10_000_000),
    estrellas: num(b.stars, 1, 5),
    plata: num(b.money, 0, 1e12),
    mejoras: num(b.un, 0, 1000),
    local: num(b.local, 1, 1000),
    vendidos: num(b.sold, 0, 1e9),
    clientes: num(b.clients, 0, 1e9),
    logros: num(b.ach, 0, 1000),
    famosos: num(b.fam, 0, 1000),
    secreto: Boolean(b.sahur),
    dispositivo: b.dev === "celular" ? "celular" : "compu",
    ancho: num(b.w, 0, 10000),
    alto: num(b.h, 0, 10000),
    idioma: txt(b.lang, 20),
    origen: txt(b.ref, 200),
    mejora: tipo === "buy" ? txt(b.pad, 40) : null,
    t: tipo === "star5" ? num(b.t, 1, 10_000_000) : null,
    record: tipo === "star5" ? id(b.k) : null,
    ciudad: decodificar(req.headers.get("x-vercel-ip-city")),
    pais: txt(req.headers.get("x-vercel-ip-country"), 4) || null,
    navegador: txt(req.headers.get("user-agent"), 300),
  };

  try {
    await cliente.from(TABLA).insert(fila);
  } catch {
    // Si la base falla, el juego no se entera.
  }
  return vacio();
}
