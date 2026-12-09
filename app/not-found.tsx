import type { Metadata } from "next";
import Link from "next/link";
import { PageShell, glass } from "./guias/shell";
import { WHATSAPP_COTIZAR } from "./lib/whatsapp";

export const metadata: Metadata = {
  title: "Página no encontrada | SNJ Soluciones",
  robots: { index: false },
};

const ATAJOS = [
  { href: "/#galeria", texto: "Ver trabajos" },
  { href: "/#servicios", texto: "Qué hacemos" },
  { href: "/guias", texto: "Guías de impresión 3D" },
];

export default function NotFound() {
  return (
    <PageShell>
      <main id="contenido" className="shell pb-24 pt-16 md:pt-24">
        <p className="font-mono-tech m-0 text-xs uppercase tracking-[0.2em]" style={{ color: "var(--tx-4)" }}>
          Error 404
        </p>
        <h1 className="t-display m-0 mt-4 max-w-[16ch]" style={{ fontSize: "clamp(2.25rem, 1.2rem + 4.5vw, 4.5rem)" }}>
          Esta página no existe
        </h1>
        <p className="t-lead mt-6 max-w-[44ch]">
          Puede que el link esté mal escrito o que la página se haya movido. Si buscabas cotizar una pieza, escribinos directo.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={WHATSAPP_COTIZAR} target="_blank" rel="noopener noreferrer" className="snj-btn snj-btn--whatsapp snj-btn--lg">
            Cotizar por WhatsApp
          </a>
          <Link href="/" className="snj-btn snj-btn--outline snj-btn--lg">
            Ir al inicio
          </Link>
        </div>

        <ul className="m-0 mt-14 grid list-none gap-3 p-0 sm:grid-cols-3">
          {ATAJOS.map((a) => (
            <li key={a.href}>
              <Link
                href={a.href}
                className="block rounded-[var(--r-md)] p-5 text-white transition-transform duration-300 hover:-translate-y-1 active:scale-[0.98]"
                style={glass}
              >
                {a.texto} <span aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </PageShell>
  );
}
