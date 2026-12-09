import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { SERVICIOS } from "../servicios/data";
import { GUIAS } from "./data";

export const glass = {
  background: "linear-gradient(135deg, rgba(255,255,255,0.13), rgba(255,255,255,0.04))",
  border: "1px solid rgba(255,255,255,0.16)",
  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.34), 0 24px 60px rgba(0,0,0,0.32)",
  backdropFilter: "blur(28px) saturate(180%)",
  WebkitBackdropFilter: "blur(28px) saturate(180%)",
} as const;

/** Marco simple (cabecera + pie) para las páginas internas de guías y zonas. */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="site-root">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[80] focus:px-4 focus:py-2 focus:rounded-full focus:bg-white focus:text-black focus:text-sm focus:font-medium"
      >
        Ir al contenido
      </a>
      <header className="shell flex items-center justify-between gap-4 py-5">
        <Link href="/" className="flex items-center" aria-label="SNJ Soluciones, ir al inicio">
          <Image src="/images/snj-logo.png" alt="SNJ Soluciones" width={147} height={69} className="h-9 w-auto" priority />
        </Link>
        <nav aria-label="Principal" className="flex items-center gap-5 text-sm">
          <Link href="/#servicios" className="hidden hover:text-white sm:inline" style={{ color: "var(--tx-3)" }}>
            Servicios
          </Link>
          <Link href="/guias" className="hidden hover:text-white sm:inline" style={{ color: "var(--tx-3)" }}>
            Guías
          </Link>
          <Link href="/#contacto" className="snj-btn snj-btn--primary snj-btn--sm">
            Cotizar
          </Link>
        </nav>
      </header>

      {children}

      <footer className="shell py-12 text-sm" style={{ color: "var(--tx-4)" }}>
        <div className="mb-10 grid gap-8 sm:grid-cols-2">
          <nav aria-label="Servicios">
            <p className="m-0 mb-1 text-white">Servicios</p>
            <ul className="m-0 flex list-none flex-col p-0">
              {SERVICIOS.map((s) => (
                <li key={s.slug}>
                  <Link href={`/servicios/${s.slug}`} className="inline-block py-2 hover:text-white">
                    {s.nombre}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Guías">
            <p className="m-0 mb-1 text-white">Guías</p>
            <ul className="m-0 flex list-none flex-col p-0">
              {GUIAS.map((g) => (
                <li key={g.slug}>
                  <Link href={`/guias/${g.slug}`} className="inline-block py-2 hover:text-white">
                    {g.nombre}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <p className="m-0">
          © {new Date().getFullYear()} SNJ Soluciones · Impresión, modelado y escaneo 3D en General Pacheco, Buenos Aires ·{" "}
          <Link href="/" className="underline underline-offset-4 hover:text-white">
            Volver al inicio
          </Link>
        </p>
      </footer>
    </div>
  );
}
