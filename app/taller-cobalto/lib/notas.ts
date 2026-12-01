"use client";

// Notas de la pestaña "Notas". Cada nota se guarda en su propia fila de Supabase
// (tabla gestion_notas). Sin Supabase configurado, se guardan en el navegador.
// Además, mientras se escribe, cada nota deja un "borrador" en el navegador: si se
// cierra la página antes de que llegue a guardarse, al volver se recupera de ahí.

import { supabase } from "./supabaseClient";

export interface Nota {
  id: string;
  titulo: string;
  contenido: string; // HTML simple: negrita, cursiva, subrayado y listas
  autor: string;
  creado: string; // ISO
  actualizado: string; // ISO
}

const TABLA = "gestion_notas";
const LOCAL_KEY = "snj-gestion-notas";
const BORRADOR = (id: string) => `snj-nota-borrador-${id}`;

interface Fila {
  id: string;
  titulo: string;
  contenido: string;
  autor: string;
  creado: string;
  actualizado: string;
  eliminado_en: string | null;
}

const aNota = (f: Fila): Nota => ({
  id: f.id,
  titulo: f.titulo ?? "",
  contenido: f.contenido ?? "",
  autor: f.autor ?? "",
  creado: f.creado,
  actualizado: f.actualizado,
});

// ---------- Guardado en el navegador (modo sin Supabase) ----------
function leerLocal(): Fila[] {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]");
  } catch {
    return [];
  }
}
function escribirLocal(filas: Fila[]) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(filas));
  } catch {}
}

export async function listarNotas(): Promise<Nota[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from(TABLA)
      .select("*")
      .is("eliminado_en", null)
      .order("actualizado", { ascending: false });
    if (error) throw new Error(error.message);
    return (data as Fila[]).map(aNota).map(conBorrador);
  }
  return leerLocal()
    .filter((f) => !f.eliminado_en)
    .map(aNota)
    .map(conBorrador)
    .sort((a, b) => b.actualizado.localeCompare(a.actualizado));
}

export async function traerNota(id: string): Promise<Nota | null> {
  if (supabase) {
    const { data, error } = await supabase.from(TABLA).select("*").eq("id", id).is("eliminado_en", null).maybeSingle();
    if (error) throw new Error(error.message);
    return data ? aNota(data as Fila) : null;
  }
  const f = leerLocal().find((x) => x.id === id && !x.eliminado_en);
  return f ? aNota(f) : null;
}

export async function crearNota(autor: string): Promise<Nota> {
  const ahora = new Date().toISOString();
  const fila: Fila = {
    id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `nota-${Date.now()}`,
    titulo: "",
    contenido: "",
    autor,
    creado: ahora,
    actualizado: ahora,
    eliminado_en: null,
  };
  if (supabase) {
    const { error } = await supabase.from(TABLA).insert(fila);
    if (error) throw new Error(error.message);
  } else {
    escribirLocal([fila, ...leerLocal()]);
  }
  return aNota(fila);
}

/** Guarda título y contenido. Devuelve la fecha de guardado (ISO). */
export async function guardarNota(id: string, titulo: string, contenido: string): Promise<string> {
  const actualizado = new Date().toISOString();
  if (supabase) {
    const { error } = await supabase.from(TABLA).update({ titulo, contenido, actualizado }).eq("id", id);
    if (error) throw new Error(error.message);
  } else {
    escribirLocal(leerLocal().map((f) => (f.id === id ? { ...f, titulo, contenido, actualizado } : f)));
  }
  return actualizado;
}

export async function borrarNota(id: string): Promise<void> {
  const eliminado_en = new Date().toISOString();
  if (supabase) {
    const { error } = await supabase.from(TABLA).update({ eliminado_en }).eq("id", id);
    if (error) throw new Error(error.message);
  } else {
    escribirLocal(leerLocal().map((f) => (f.id === id ? { ...f, eliminado_en } : f)));
  }
  borrarBorrador(id);
}

// ---------- Borrador de respaldo en el navegador ----------
export interface Borrador {
  titulo: string;
  contenido: string;
  t: number; // cuándo se escribió (ms)
}

export function leerBorrador(id: string): Borrador | null {
  try {
    const b = JSON.parse(localStorage.getItem(BORRADOR(id)) || "null");
    return b && typeof b.t === "number" ? b : null;
  } catch {
    return null;
  }
}
export function escribirBorrador(id: string, b: Borrador) {
  try {
    localStorage.setItem(BORRADOR(id), JSON.stringify(b));
  } catch {}
}
export function borrarBorrador(id: string) {
  try {
    localStorage.removeItem(BORRADOR(id));
  } catch {}
}

/** Si hay un borrador más nuevo que lo guardado, lo muestra en la lista. */
function conBorrador(n: Nota): Nota {
  const b = leerBorrador(n.id);
  if (b && b.t > Date.parse(n.actualizado)) return { ...n, titulo: b.titulo, contenido: b.contenido };
  return n;
}

// ---------- Limpieza del HTML ----------
// Solo se permiten estas etiquetas; el resto se reemplaza por su texto.
const PERMITIDAS = new Set(["B", "STRONG", "U", "I", "EM", "UL", "OL", "LI", "BR", "DIV", "P"]);

export function limpiarHTML(html: string): string {
  if (typeof window === "undefined" || !html) return "";
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html");
  const raiz = doc.body.firstElementChild as HTMLElement | null;
  if (!raiz) return "";
  const limpiar = (el: Element) => {
    for (const hijo of Array.from(el.children)) {
      limpiar(hijo);
      if (!PERMITIDAS.has(hijo.tagName)) {
        if (["SCRIPT", "STYLE", "IFRAME", "OBJECT", "EMBED"].includes(hijo.tagName)) hijo.remove();
        else hijo.replaceWith(...Array.from(hijo.childNodes));
      } else {
        for (const a of Array.from(hijo.attributes)) hijo.removeAttribute(a.name);
      }
    }
  };
  limpiar(raiz);
  return raiz.innerHTML;
}

/** Texto plano de una nota, para la vista previa de la lista. */
export function textoPlano(html: string): string {
  if (typeof window === "undefined" || !html) return "";
  const doc = new DOMParser().parseFromString(html.replace(/<(br|\/div|\/p|\/li)>/gi, " $&"), "text/html");
  return (doc.body.textContent || "").replace(/\s+/g, " ").trim();
}

export function cuando(iso: string): string {
  const d = new Date(iso);
  const hoy = new Date();
  const ayer = new Date();
  ayer.setDate(hoy.getDate() - 1);
  const hora = d.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" });
  if (d.toDateString() === hoy.toDateString()) return `Hoy ${hora}`;
  if (d.toDateString() === ayer.toDateString()) return `Ayer ${hora}`;
  return d.toLocaleDateString("es-AR", { day: "numeric", month: "short" });
}
