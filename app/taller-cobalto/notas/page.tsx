"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useAuth } from "../lib/auth";
import { BASE } from "../lib/rutas";
import { Nota, listarNotas, crearNota, textoPlano, cuando } from "../lib/notas";

export default function Notas() {
  const { usuario } = useAuth();
  const router = useRouter();
  const [notas, setNotas] = useState<Nota[] | null>(null);
  const [error, setError] = useState("");
  const [creando, setCreando] = useState(false);

  useEffect(() => {
    listarNotas()
      .then(setNotas)
      .catch((e) => setError(`No se pudieron cargar las notas (${e.message}).`));
  }, []);

  async function nueva() {
    setCreando(true);
    try {
      const n = await crearNota(usuario ?? "");
      router.push(`${BASE}/notas/${n.id}`);
    } catch (e) {
      setError(`No se pudo crear la nota (${(e as Error).message}).`);
      setCreando(false);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5 gap-3">
        <p className="text-sm text-white/50">Ideas, listas y todo lo que quieras anotar. Se guarda solo.</p>
        <button
          onClick={nueva}
          disabled={creando}
          className="rounded-md bg-white text-black px-4 py-2 text-sm shrink-0"
        >
          + Nueva nota
        </button>
      </div>

      {error && <p className="text-sm text-red-400 mb-4">{error}</p>}

      {notas === null && !error && (
        <div className="grid sm:grid-cols-2 gap-4">
          {[0, 1].map((i) => (
            <div key={i} className="g-nota-esqueleto rounded-lg" />
          ))}
        </div>
      )}

      {notas?.length === 0 && (
        <div className="border border-dashed border-white/10 rounded-lg p-10 text-center">
          <p className="text-white/70 mb-1">Todavía no hay notas</p>
          <p className="text-sm text-white/40">Tocá &quot;Nueva nota&quot; para empezar, por ejemplo con &quot;Ideas para reels&quot;.</p>
        </div>
      )}

      {notas && notas.length > 0 && (
        <div className="grid sm:grid-cols-2 gap-4">
          {notas.map((n, i) => {
            const vista = textoPlano(n.contenido);
            return (
              <motion.div
                key={n.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: Math.min(i, 8) * 0.05, ease: "easeOut" }}
              >
                <Link href={`${BASE}/notas/${n.id}`} className="g-nota-tarjeta g-vidrio">
                  <span className="g-nota-titulo">{n.titulo.trim() || "Sin título"}</span>
                  <span className="g-nota-vista">{vista || "Vacía"}</span>
                  <span className="g-nota-fecha">
                    {cuando(n.actualizado)}
                    {n.autor ? ` · ${n.autor}` : ""}
                  </span>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
