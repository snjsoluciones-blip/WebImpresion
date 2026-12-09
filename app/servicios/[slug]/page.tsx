import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SERVICIOS, SITE, getServicio } from "../data";
import { GUIAS } from "../../guias/data";
import { PageShell, glass } from "../../guias/shell";
import { mensajeCotizar, whatsappUrl } from "../../lib/whatsapp";
import { TRABAJOS } from "../trabajos";
import TrabajosGaleria from "../TrabajosGaleria";

// "Armar mi pedido" abre el formulario con el servicio ya elegido según la página.
const SERVICIO_DE_PAGINA: Record<string, string> = {
  "imprimir-archivo-stl": "imprimir",
  "maquetas-de-arquitectura-3d": "imprimir",
  "modelado-3d-a-medida": "modelar",
  "repuestos-3d": "modelar",
  "repuestos-3d-autos-de-carrera": "modelar",
  "trofeos-personalizados-3d": "modelar",
  "llaveros-personalizados-3d": "modelar",
  "merchandising-empresas-y-locales": "modelar",
  "regalos-empresariales-fin-de-anio": "modelar",
  "escaneo-3d": "escanear",
};
const pedidoHref = (slug: string) =>
  SERVICIO_DE_PAGINA[slug] ? `/?servicio=${SERVICIO_DE_PAGINA[slug]}#contacto` : "/#contacto";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return SERVICIOS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const s = getServicio(slug);
  if (!s) return {};
  const url = `${SITE}/servicios/${s.slug}`;
  return {
    title: s.title,
    description: s.description,
    alternates: { canonical: url },
    openGraph: {
      title: s.title,
      description: s.description,
      url,
      siteName: "SNJ Soluciones",
      locale: "es_AR",
      type: "article",
      images: [{ url: s.imagen.src, alt: s.imagen.alt }],
    },
    twitter: { card: "summary_large_image", title: s.title, description: s.description, images: [s.imagen.src] },
  };
}

// Lo que dice el mensaje de WhatsApp ("quiero cotizar: …"), escrito desde el lado del cliente.
const TEMA_WHATSAPP: Record<string, string> = {
  "imprimir-archivo-stl": "imprimir mi archivo STL o 3MF",
  "merchandising-empresas-y-locales": "piezas con la marca de mi empresa o local",
  "regalos-empresariales-fin-de-anio": "regalos de fin de año para mi empresa",
};
function temaWhatsapp(s: { slug: string; nombre: string }) {
  return TEMA_WHATSAPP[s.slug] ?? s.nombre.charAt(0).toLowerCase() + s.nombre.slice(1);
}

// Guías para los servicios que ninguna guía menciona.
const GUIAS_SUGERIDAS: Record<string, string[]> = {
  "trofeos-personalizados-3d": ["cuanto-cuesta-imprimir-en-3d", "pla-petg-abs-tpu-que-material-elegir", "como-preparar-un-archivo-para-imprimir-en-3d"],
  "maquetas-de-arquitectura-3d": ["como-preparar-un-archivo-para-imprimir-en-3d", "stl-o-3mf-que-formato-conviene", "cuanto-cuesta-imprimir-en-3d"],
  "impresion-3d-zona-norte": ["cuanto-cuesta-imprimir-en-3d", "pla-petg-abs-tpu-que-material-elegir", "como-medir-una-pieza-para-imprimirla-en-3d"],
};

export default async function ServicioPage({ params }: Props) {
  const { slug } = await params;
  const s = getServicio(slug);
  if (!s) notFound();

  const url = `${SITE}/servicios/${s.slug}`;
  // Guías que mencionan este servicio; si no hay, las elegidas a mano para ese servicio
  // (o las tres primeras). No se agregan a `servicios` de la guía porque eso alarga su lista.
  const guiasDe = GUIAS.filter((g) => g.servicios.includes(s.slug));
  const sugeridas = (GUIAS_SUGERIDAS[s.slug] ?? [])
    .map((slug) => GUIAS.find((g) => g.slug === slug))
    .filter((g): g is (typeof GUIAS)[number] => Boolean(g));
  const guias = (guiasDe.length ? guiasDe : sugeridas.length ? sugeridas : GUIAS).slice(0, 3);
  // Trabajos reales para mostrar; se saca la foto que ya está arriba.
  const trabajos = (TRABAJOS[s.slug] ?? []).filter((t) => t.src !== s.imagen.src);
  const relacionadas = s.relacionadas.map((r) => getServicio(r)).filter((x): x is NonNullable<typeof x> => Boolean(x));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: s.h1,
        description: s.description,
        url,
        serviceType: s.nombre,
        provider: { "@id": `${SITE}/#negocio` },
        areaServed: ["Pacheco", "Tigre", "Zona Norte GBA", "CABA", "Argentina"],
        image: [s.imagen.src, ...trabajos.map((t) => t.src)].map((src) => `${SITE}${src}`),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: SITE },
          { "@type": "ListItem", position: 2, name: s.h1, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: s.faq.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <PageShell>
      <main id="contenido" className="shell" style={{ paddingBlock: "clamp(2rem, 1rem + 4vw, 5rem)" }}>
        <nav aria-label="Ruta" className="mb-6 text-sm" style={{ color: "var(--tx-4)" }}>
          <Link href="/" className="-my-3 inline-block py-3 hover:text-white">
            Inicio
          </Link>
          <span aria-hidden="true"> / </span>
          <span aria-current="page" style={{ color: "var(--tx-2)" }}>{s.nombre}</span>
        </nav>

        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <h1 className="t-display" style={{ fontSize: "clamp(2.25rem, 1.2rem + 4.5vw, 4.5rem)" }}>
              {s.h1}
            </h1>
            <p className="t-lead mt-6">{s.lead}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={whatsappUrl(mensajeCotizar(temaWhatsapp(s)))}
                target="_blank"
                rel="noopener noreferrer"
                className="snj-btn snj-btn--whatsapp snj-btn--lg"
              >
                Cotizar por WhatsApp
                <span className="sr-only"> (abre en una pestaña nueva)</span>
              </a>
              <Link href={pedidoHref(s.slug)} className="snj-btn snj-btn--outline snj-btn--lg">
                Armar mi pedido
              </Link>
            </div>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--r-lg)]" style={glass}>
            <Image
              src={s.imagen.src}
              alt={s.imagen.alt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              quality={75}
              className="object-cover"
            />
          </div>
        </div>

        {trabajos.length >= 2 && (
          <section className="mt-20" aria-labelledby="trabajos-title">
            <h2 id="trabajos-title" className="t-h3 m-0 text-white">
              Trabajos que ya hicimos
            </h2>
            <TrabajosGaleria trabajos={trabajos} whatsappHref={whatsappUrl(mensajeCotizar(temaWhatsapp(s)))} />
            <p className="t-body mt-4 text-sm">
              <Link href="/#galeria" className="underline underline-offset-4 hover:text-white">
                Ver todos los trabajos
              </Link>
            </p>
          </section>
        )}

        <div className="mt-20 grid gap-5 md:grid-cols-2">
          {s.secciones.map((sec) => (
            <section key={sec.h2} className="rounded-[var(--r-lg)] p-6 md:p-8" style={glass}>
              <h2 className="t-h3 m-0 text-white">{sec.h2}</h2>
              {sec.parrafos.map((p) => (
                <p key={p} className="t-body mt-3">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>

        <section className="mt-20" aria-labelledby="faq-title">
          <h2 id="faq-title" className="t-h3 m-0 text-white">
            Preguntas frecuentes
          </h2>
          <div className="mt-5 flex flex-col gap-4">
            {s.faq.map((f) => (
              <div key={f.q} className="rounded-[var(--r-md)] p-5" style={glass}>
                <h3 className="m-0 text-base font-medium text-white">{f.q}</h3>
                <p className="t-body mt-2">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section
          className="mt-16 flex flex-col items-start gap-5 rounded-[var(--r-lg)] p-6 md:flex-row md:items-center md:justify-between md:p-8"
          style={glass}
          aria-labelledby="cierre-title"
        >
          <div>
            <h2 id="cierre-title" className="t-h3 m-0 text-white">
              ¿Lo hacemos?
            </h2>
            <p className="t-body m-0 mt-2 max-w-[46ch]">
              Mandanos una foto con medidas o tu archivo por WhatsApp y te respondemos con el precio.
            </p>
          </div>
          <a
            href={whatsappUrl(mensajeCotizar(temaWhatsapp(s)))}
            target="_blank"
            rel="noopener noreferrer"
            className="snj-btn snj-btn--whatsapp snj-btn--lg shrink-0"
          >
            Escribir por WhatsApp
            <span className="sr-only"> (abre en una pestaña nueva)</span>
          </a>
        </section>

        <section className="mt-20" aria-labelledby="guias-title">
          <h2 id="guias-title" className="t-h3 m-0 text-white">
            Guías relacionadas
          </h2>
          <ul className="m-0 mt-5 grid list-none gap-3 p-0 sm:grid-cols-3">
            {guias.map((g) => (
              <li key={g.slug}>
                <Link
                  href={`/guias/${g.slug}`}
                  className="block rounded-[var(--r-md)] p-5 text-white transition-transform duration-300 hover:-translate-y-1 active:scale-[0.98]"
                  style={glass}
                >
                  {g.nombre}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-20" aria-labelledby="mas-title">
          <h2 id="mas-title" className="t-h3 m-0 text-white">
            También te puede interesar
          </h2>
          <ul className="m-0 mt-5 grid list-none gap-3 p-0 sm:grid-cols-3">
            {relacionadas.map((r) => (
              <li key={r.slug}>
                <Link
                  href={`/servicios/${r.slug}`}
                  className="block rounded-[var(--r-md)] p-5 text-white transition-transform duration-300 hover:-translate-y-1 active:scale-[0.98]"
                  style={glass}
                >
                  {r.nombre}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </PageShell>
  );
}
