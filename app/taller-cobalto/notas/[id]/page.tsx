"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { BASE } from "../../lib/rutas";
import {
  traerNota,
  guardarNota,
  borrarNota,
  leerBorrador,
  escribirBorrador,
  borrarBorrador,
  limpiarHTML,
  textoPlano,
  cuando,
} from "../../lib/notas";

type Estado = "cargando" | "guardado" | "guardando" | "error" | "no-existe";

const BOTONES = [
  { cmd: "bold", etiqueta: "Negrita", icono: <b>B</b> },
  { cmd: "italic", etiqueta: "Cursiva", icono: <i style={{ fontFamily: "Georgia, serif" }}>I</i> },
  { cmd: "underline", etiqueta: "Subrayado", icono: <u>U</u> },
  {
    cmd: "insertUnorderedList",
    etiqueta: "Lista con puntos",
    icono: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="5" cy="7" r="1.3" />
        <circle cx="5" cy="12" r="1.3" />
        <circle cx="5" cy="17" r="1.3" />
        <path d="M9.5 7H20M9.5 12H20M9.5 17H20" />
      </svg>
    ),
  },
  {
    cmd: "insertOrderedList",
    etiqueta: "Lista numerada",
    icono: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 5.5 5.5 4.5V9.5M4 9.5H7M4 14.5a1.5 1.5 0 0 1 3 0c0 1.2-3 2-3 3.5H7" />
        <path d="M10.5 7H20M10.5 12H20M10.5 17H20" />
      </svg>
    ),
  },
] as const;

export default function NotaEditor() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const editorRef = useRef<HTMLDivElement>(null);
  const tituloRef = useRef("");
  const [titulo, setTitulo] = useState("");
  const [estado, setEstado] = useState<Estado>("cargando");
  const [guardadoEn, setGuardadoEn] = useState("");
  const [activos, setActivos] = useState<Record<string, boolean>>({});
  const [vacia, setVacia] = useState(true);

  const pendiente = useRef(false);
  const guardando = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const listo = useRef(false);

  // ---------- Guardado ----------
  const guardarRef = useRef<() => void>(() => {});
  const guardar = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    if (!listo.current || !pendiente.current || !editorRef.current) return;
    if (guardando.current) return; // al terminar el guardado en curso se vuelve a llamar
    guardando.current = true;
    pendiente.current = false;
    const desde = Date.now();
    const html = editorRef.current.innerHTML;
    try {
      const en = await guardarNota(id, tituloRef.current, html);
      const b = leerBorrador(id);
      if (b && b.t <= desde) borrarBorrador(id);
      setGuardadoEn(en);
      if (!pendiente.current) setEstado("guardado");
    } catch {
      pendiente.current = true;
      setEstado("error");
      timer.current = setTimeout(() => guardarRef.current(), 4000); // reintenta solo
    } finally {
      guardando.current = false;
    }
    if (pendiente.current && !timer.current) guardarRef.current();
  }, [id]);
  useEffect(() => {
    guardarRef.current = guardar;
  }, [guardar]);

  const huboCambio = useCallback(() => {
    if (!listo.current || !editorRef.current) return;
    const html = editorRef.current.innerHTML;
    // Respaldo inmediato en el navegador: si se cierra la página, no se pierde nada.
    escribirBorrador(id, { titulo: tituloRef.current, contenido: html, t: Date.now() });
    setVacia(!textoPlano(html) && !/<li/i.test(html));
    pendiente.current = true;
    setEstado("guardando");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(guardar, 700);
  }, [id, guardar]);

  // ---------- Carga ----------
  useEffect(() => {
    let cancelado = false;
    traerNota(id)
      .then((nota) => {
        if (cancelado) return;
        const b = leerBorrador(id);
        if (!nota) {
          setEstado("no-existe");
          return;
        }
        let t = nota.titulo;
        let c = nota.contenido;
        const recuperado = !!b && b.t > Date.parse(nota.actualizado);
        if (recuperado) {
          t = b!.titulo;
          c = b!.contenido;
        }
        const limpio = limpiarHTML(c);
        if (editorRef.current) editorRef.current.innerHTML = limpio;
        tituloRef.current = t;
        setTitulo(t);
        setVacia(!textoPlano(limpio) && !/<li/i.test(limpio));
        setGuardadoEn(nota.actualizado);
        listo.current = true;
        if (recuperado) {
          // Lo que había quedado sin guardar en este navegador se sube ahora.
          pendiente.current = true;
          setEstado("guardando");
          guardar();
        } else {
          if (b) borrarBorrador(id);
          setEstado("guardado");
        }
        // Nota nueva: el cursor queda listo en el título (cuando el campo ya está habilitado).
        if (!t && !textoPlano(limpio)) setTimeout(() => document.getElementById("g-nota-titulo")?.focus(), 60);
      })
      .catch(() => {
        if (cancelado) return;
        // Sin conexión: si hay borrador, se muestra igual para poder seguir escribiendo.
        const b = leerBorrador(id);
        if (b && editorRef.current) {
          editorRef.current.innerHTML = limpiarHTML(b.contenido);
          tituloRef.current = b.titulo;
          setTitulo(b.titulo);
          setVacia(!textoPlano(b.contenido));
          listo.current = true;
          pendiente.current = true;
          setEstado("error");
          timer.current = setTimeout(guardar, 4000);
        } else setEstado("error");
      });
    return () => {
      cancelado = true;
    };
  }, [id, guardar]);

  // Al cerrar, cambiar de pestaña o salir de la pantalla: guarda ya.
  useEffect(() => {
    const ya = () => {
      guardar();
    };
    const alOcultar = () => {
      if (document.visibilityState === "hidden") ya();
    };
    window.addEventListener("pagehide", ya);
    document.addEventListener("visibilitychange", alOcultar);
    return () => {
      window.removeEventListener("pagehide", ya);
      document.removeEventListener("visibilitychange", alOcultar);
      ya();
    };
  }, [guardar]);

  // Qué botones están prendidos según dónde está el cursor.
  useEffect(() => {
    const actualizar = () => {
      const sel = document.getSelection();
      if (!sel || !editorRef.current || !editorRef.current.contains(sel.anchorNode)) return;
      const a: Record<string, boolean> = {};
      for (const b of BOTONES) {
        try {
          a[b.cmd] = document.queryCommandState(b.cmd);
        } catch {}
      }
      setActivos(a);
    };
    document.addEventListener("selectionchange", actualizar);
    return () => document.removeEventListener("selectionchange", actualizar);
  }, []);

  function formato(cmd: string) {
    editorRef.current?.focus();
    document.execCommand(cmd);
    huboCambio();
    const a = { ...activos };
    try {
      a[cmd] = document.queryCommandState(cmd);
    } catch {}
    setActivos(a);
  }

  function alPegar(e: React.ClipboardEvent<HTMLDivElement>) {
    e.preventDefault();
    const html = e.clipboardData.getData("text/html");
    if (html) document.execCommand("insertHTML", false, limpiarHTML(html));
    else document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
  }

  async function volver() {
    await guardar();
    const html = editorRef.current?.innerHTML ?? "";
    // Una nota que quedó totalmente vacía no se guarda en la lista.
    if (listo.current && !tituloRef.current.trim() && !textoPlano(html) && !/<li/i.test(html)) {
      try {
        await borrarNota(id);
      } catch {}
    }
    router.push(`${BASE}/notas`);
  }

  async function borrar() {
    if (!confirm(`¿Borrar la nota "${tituloRef.current.trim() || "Sin título"}"?`)) return;
    try {
      listo.current = false;
      if (timer.current) clearTimeout(timer.current);
      await borrarNota(id);
      router.push(`${BASE}/notas`);
    } catch (e) {
      listo.current = true;
      alert(`No se pudo borrar (${(e as Error).message}).`);
    }
  }

  if (estado === "no-existe") {
    return (
      <div className="border border-dashed border-white/10 rounded-lg p-10 text-center">
        <p className="text-white/70 mb-3">Esta nota no existe o fue borrada.</p>
        <Link href={`${BASE}/notas`} className="rounded-md bg-white/10 px-4 py-2 text-sm">
          Volver a Notas
        </Link>
      </div>
    );
  }

  const textoEstado =
    estado === "cargando"
      ? "Abriendo…"
      : estado === "guardando"
        ? "Guardando…"
        : estado === "error"
          ? "Sin conexión · guardado en este dispositivo"
          : guardadoEn
            ? `Guardado · ${cuando(guardadoEn)}`
            : "Guardado";

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-4">
        <button onClick={volver} className="rounded-md bg-white/10 px-4 py-2 text-sm">
          ‹ Notas
        </button>
        <span className={`g-nota-estado ${estado === "error" ? "es-error" : ""}`} aria-live="polite">
          <i data-estado={estado} />
          {textoEstado}
        </span>
      </div>

      <div className="g-nota-hoja g-vidrio">
        <input
          id="g-nota-titulo"
          value={titulo}
          disabled={estado === "cargando"}
          onChange={(e) => {
            tituloRef.current = e.target.value;
            setTitulo(e.target.value);
            huboCambio();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              editorRef.current?.focus();
            }
          }}
          placeholder="Título"
          className="g-nota-input-titulo"
          maxLength={120}
        />

        <div className="g-nota-barra" role="toolbar" aria-label="Formato">
          {BOTONES.map((b) => (
            <button
              key={b.cmd}
              type="button"
              title={b.etiqueta}
              aria-label={b.etiqueta}
              aria-pressed={!!activos[b.cmd]}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => formato(b.cmd)}
              className="g-nota-boton"
            >
              {b.icono}
            </button>
          ))}
        </div>

        <div
          ref={editorRef}
          className="g-nota-editor"
          contentEditable={estado !== "cargando"}
          suppressContentEditableWarning
          data-vacia={vacia ? "1" : undefined}
          data-placeholder="Escribí acá…"
          onInput={huboCambio}
          onPaste={alPegar}
          spellCheck
        />
      </div>

      <div className="mt-6 text-center">
        <button onClick={borrar} className="text-sm text-red-400/80 hover:text-red-400 px-3 py-2">
          Borrar nota
        </button>
      </div>
    </div>
  );
}
