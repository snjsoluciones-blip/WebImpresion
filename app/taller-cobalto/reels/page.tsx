"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useStore, newId } from "../lib/store";
import type { Reel } from "../lib/types";
import { momentoReel } from "../lib/reels";

const DIAS = ["L", "M", "M", "J", "V", "S", "D"];
const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function diaLargo(fecha: string) {
  const d = new Date(`${fecha}T12:00:00`);
  const t = d.toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long" });
  return t.charAt(0).toUpperCase() + t.slice(1);
}

const VACIO = { fecha: "", hora: "10:00", titulo: "", texto: "", video: "", instagram: "" };

export default function Reels() {
  const { db, applyBatch } = useStore();
  const ahora = new Date();
  const hoy = iso(ahora);
  const reels = useMemo(
    () => db.reels.filter((r) => !r.eliminadoEn).sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora)),
    [db.reels]
  );
  const porDia = useMemo(() => {
    const m = new Map<string, Reel[]>();
    for (const r of reels) m.set(r.fecha, [...(m.get(r.fecha) ?? []), r]);
    return m;
  }, [reels]);

  // Día elegido: hoy si hay reel, si no el próximo que sale.
  const inicial = porDia.has(hoy) ? hoy : reels.find((r) => r.fecha >= hoy)?.fecha ?? hoy;
  const [elegido, setElegido] = useState(inicial);
  const [mes, setMes] = useState(() => {
    const d = new Date(`${inicial}T12:00:00`);
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [editando, setEditando] = useState<null | { id: string | null; datos: typeof VACIO }>(null);
  const [aviso, setAviso] = useState("");

  // Celdas del mes, empezando el lunes.
  const celdas = useMemo(() => {
    const primero = new Date(mes.getFullYear(), mes.getMonth(), 1);
    const corrimiento = (primero.getDay() + 6) % 7;
    const dias = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
    const lista: (string | null)[] = Array(corrimiento).fill(null);
    for (let i = 1; i <= dias; i++) lista.push(iso(new Date(mes.getFullYear(), mes.getMonth(), i)));
    while (lista.length % 7) lista.push(null);
    return lista;
  }, [mes]);
  const nombreMes = mes.toLocaleDateString("es-AR", { month: "long", year: "numeric" });

  const delDia = porDia.get(elegido) ?? [];

  function mostrarAviso(t: string) {
    setAviso(t);
    setTimeout(() => setAviso(""), 2200);
  }

  async function compartir(r: Reel) {
    const url = r.instagram || r.video;
    try {
      if (navigator.share) {
        await navigator.share({ title: r.titulo, text: `Reel de SNJ: ${r.titulo}`, url });
        return;
      }
    } catch {
      return; // cerró el menú de compartir
    }
    await navigator.clipboard.writeText(url);
    mostrarAviso("Link copiado. Pegalo en WhatsApp.");
  }

  function guardar() {
    if (!editando) return;
    const d = editando.datos;
    if (!d.fecha || !d.titulo.trim()) {
      mostrarAviso("Poné al menos el día y el gancho.");
      return;
    }
    if (editando.id) {
      const id = editando.id;
      applyBatch((db) => ({ ...db, reels: db.reels.map((r) => (r.id === id ? { ...r, ...d } : r)) }));
    } else {
      applyBatch((db) => ({ ...db, reels: [...db.reels, { id: newId(), eliminadoEn: "", ...d }] }));
    }
    setElegido(d.fecha);
    const f = new Date(`${d.fecha}T12:00:00`);
    setMes(new Date(f.getFullYear(), f.getMonth(), 1));
    setEditando(null);
    mostrarAviso("Guardado");
  }

  function borrar(r: Reel) {
    if (!confirm(`¿Sacar "${r.titulo}" del calendario? (El video sigue en Metricool.)`)) return;
    applyBatch((db) => ({ ...db, reels: db.reels.filter((x) => x.id !== r.id) }));
  }

  return (
    <div className="g-reels">
      <div className="flex items-center justify-between mb-5 gap-3">
        <p className="text-sm text-white/50">Qué video sale cada día. Tocá un día para verlo.</p>
        <button
          onClick={() => setEditando({ id: null, datos: { ...VACIO, fecha: elegido } })}
          className="rounded-md bg-white text-black px-4 py-2 text-sm shrink-0"
        >
          + Agregar reel
        </button>
      </div>

      {/* Calendario */}
      <section className="g-cal g-vidrio">
        <div className="g-cal-cabeza">
          <button aria-label="Mes anterior" onClick={() => setMes(new Date(mes.getFullYear(), mes.getMonth() - 1, 1))}>
            <svg viewBox="0 0 24 24"><path d="m15 6-6 6 6 6" /></svg>
          </button>
          <span>{nombreMes.charAt(0).toUpperCase() + nombreMes.slice(1)}</span>
          <button aria-label="Mes siguiente" onClick={() => setMes(new Date(mes.getFullYear(), mes.getMonth() + 1, 1))}>
            <svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6" /></svg>
          </button>
        </div>
        <div className="g-cal-grilla">
          {DIAS.map((d, i) => (
            <span key={i} className="g-cal-dia-nombre">{d}</span>
          ))}
          {celdas.map((f, i) => {
            if (!f) return <span key={i} />;
            const lista = porDia.get(f) ?? [];
            const salio = lista.length > 0 && lista.every((r) => momentoReel(r) <= ahora);
            return (
              <button
                key={f}
                onClick={() => setElegido(f)}
                aria-label={`${diaLargo(f)}${lista.length ? `: ${lista.length === 1 ? "1 reel" : `${lista.length} reels`}` : ""}`}
                aria-pressed={f === elegido}
                className="g-cal-dia"
                data-elegido={f === elegido || undefined}
                data-hoy={f === hoy || undefined}
                data-tiene={lista.length > 0 || undefined}
              >
                {f === elegido && (
                  <motion.span layoutId="g-cal-burbuja" className="g-cal-burbuja" transition={{ type: "spring", stiffness: 420, damping: 32 }} />
                )}
                <span className="g-cal-num">{Number(f.slice(8))}</span>
                {lista.length > 0 && <i className="g-cal-punto" data-salio={salio || undefined} />}
              </button>
            );
          })}
        </div>
      </section>

      {/* El día elegido */}
      <h2 className="g-reels-dia">{diaLargo(elegido)}</h2>
      <AnimatePresence mode="wait">
        <motion.div
          key={elegido}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
        >
          {delDia.length === 0 && (
            <div className="border border-dashed border-white/10 rounded-lg p-8 text-center">
              <p className="text-white/70 mb-1">Este día no sale ningún reel</p>
              <p className="text-sm text-white/40">Tocá &quot;Agregar reel&quot; para sumar uno.</p>
            </div>
          )}
          {delDia.map((r) => {
            const salio = momentoReel(r) <= ahora;
            return (
              <article key={r.id} className="g-reel g-vidrio">
                <div className="g-reel-info">
                  <span className="g-reel-estado" data-salio={salio || undefined}>
                    {salio ? `Salió a las ${r.hora}` : `Sale a las ${r.hora}`}
                  </span>
                  <h3>{r.titulo}</h3>
                  {r.texto && <p>{r.texto}</p>}
                </div>
                {r.video ? (
                  <video className="g-reel-video" src={r.video} controls playsInline preload="metadata" />
                ) : (
                  <div className="g-reel-sin-video">Todavía sin video</div>
                )}
                <div className="g-reel-botones">
                  {r.video && (
                    <button onClick={() => compartir(r)} className="g-reel-principal">Compartir</button>
                  )}
                  {r.instagram && (
                    <a href={r.instagram} target="_blank" rel="noopener noreferrer">Ver en Instagram</a>
                  )}
                  <button
                    onClick={() =>
                      setEditando({
                        id: r.id,
                        datos: { fecha: r.fecha, hora: r.hora, titulo: r.titulo, texto: r.texto, video: r.video, instagram: r.instagram },
                      })
                    }
                  >
                    Editar
                  </button>
                  <button onClick={() => borrar(r)} className="g-reel-borrar">Sacar</button>
                </div>
              </article>
            );
          })}
        </motion.div>
      </AnimatePresence>

      {/* Agregar / editar */}
      <AnimatePresence>
        {editando && (
          <motion.div
            className="g-hoja-fondo"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setEditando(null)}
          >
            <motion.div
              className="g-hoja"
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              transition={{ type: "spring", stiffness: 380, damping: 34 }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3>{editando.id ? "Editar reel" : "Nuevo reel"}</h3>
              {(
                [
                  ["fecha", "Día", "date"],
                  ["hora", "Hora", "time"],
                  ["titulo", "Gancho (la primera frase)", "text"],
                  ["video", "Link del video (.mp4)", "url"],
                  ["instagram", "Link de Instagram (cuando salga)", "url"],
                ] as const
              ).map(([campo, etiqueta, tipo]) => (
                <label key={campo}>
                  <span>{etiqueta}</span>
                  <input
                    className="input"
                    type={tipo}
                    value={editando.datos[campo]}
                    onChange={(e) => setEditando({ ...editando, datos: { ...editando.datos, [campo]: e.target.value } })}
                  />
                </label>
              ))}
              <label>
                <span>Texto</span>
                <textarea
                  className="input"
                  rows={3}
                  value={editando.datos.texto}
                  onChange={(e) => setEditando({ ...editando, datos: { ...editando.datos, texto: e.target.value } })}
                />
              </label>
              <div className="g-hoja-botones">
                <button onClick={() => setEditando(null)}>Cancelar</button>
                <button onClick={guardar} className="g-reel-principal">Guardar</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {aviso && (
          <motion.div
            className="g-isla"
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
          >
            {aviso}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
