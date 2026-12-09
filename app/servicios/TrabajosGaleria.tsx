"use client";

import Image from "next/image";
import { useCallback, useState } from "react";
import Lightbox from "../components/ui/Lightbox";
import type { Trabajo } from "./trabajos";

const glass = {
  background: "linear-gradient(135deg, rgba(255,255,255,0.13), rgba(255,255,255,0.04))",
  border: "1px solid rgba(255,255,255,0.16)",
} as const;

/** Fotos de trabajos reales en una página de servicio: en el celu se pasan con el dedo; al tocar, se ven en grande. */
export default function TrabajosGaleria({ trabajos, whatsappHref }: { trabajos: Trabajo[]; whatsappHref?: string }) {
  const [abierta, setAbierta] = useState<number | null>(null);
  const total = trabajos.length;
  const cerrar = useCallback(() => setAbierta(null), []);
  const anterior = useCallback(() => setAbierta((i) => (i === null ? i : (i - 1 + total) % total)), [total]);
  const siguiente = useCallback(() => setAbierta((i) => (i === null ? i : (i + 1) % total)), [total]);
  const actual = trabajos[abierta ?? 0];

  return (
    <>
      <ul
        className={`desliza m-0 mt-5 flex list-none gap-3 p-0 max-sm:-mx-[var(--gutter)] max-sm:overflow-x-auto max-sm:px-[var(--gutter)] max-sm:pb-2 sm:grid sm:grid-cols-2 ${
          total === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"
        }`}
      >
        {trabajos.map((t, i) => (
          <li key={t.src} className="max-sm:w-[72%] max-sm:shrink-0 max-sm:snap-center">
            <figure className="m-0">
              <button
                type="button"
                onClick={() => setAbierta(i)}
                className="group relative block aspect-[4/5] w-full overflow-hidden rounded-[var(--r-md)] transition-transform duration-300 active:scale-[0.98]"
                style={glass}
                aria-label={`Ver en grande: ${t.titulo}`}
              >
                <Image
                  src={t.src}
                  alt={t.alt}
                  fill
                  sizes="(max-width: 640px) 72vw, (max-width: 1024px) 50vw, 25vw"
                  quality={70}
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </button>
              <figcaption className="t-body mt-3 text-sm">{t.titulo}</figcaption>
            </figure>
          </li>
        ))}
      </ul>

      <Lightbox
        open={abierta !== null}
        onClose={cerrar}
        onPrev={total > 1 ? anterior : undefined}
        onNext={total > 1 ? siguiente : undefined}
        index={abierta ?? 0}
        total={total}
        src={actual.src}
        alt={actual.alt}
        title={actual.titulo}
        action={
          whatsappHref && (
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="snj-btn snj-btn--whatsapp snj-btn--md">
              Quiero algo así
              <span className="sr-only"> (abre WhatsApp en una pestaña nueva)</span>
            </a>
          )
        }
      />
    </>
  );
}
