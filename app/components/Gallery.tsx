"use client";

import { useCallback, useState, type CSSProperties } from "react";
import Link from "next/link";
import { mensajeCotizar, whatsappUrl } from "../lib/whatsapp";
import Section from "./ui/Section";
import SectionHeading from "./ui/SectionHeading";
import MediaFrame from "./ui/MediaFrame";
import TiltCard from "./ui/TiltCard";
import Lightbox from "./ui/Lightbox";
import Stagger from "./ui/Stagger";
import { usePointerFine } from "./ui/usePointerFine";
import { useReducedMotionSafe } from "./ui/useReducedMotionSafe";

interface GalleryItem {
  src: string;
  video?: string;
  title: string;
  desc: string;
  category: string;
  /** Alt descriptivo: no repite el título. */
  alt: string;
  /** Rótulo mono que aparece en hover sobre la foto. Solo datos ya publicados. */
  label: string;
  /** Ficha técnica: tomada literalmente de la descripción publicada. */
  specs: { k: string; v: string }[];
  /** Segunda foto en paralelo (díptico), p. ej. otra unidad de la misma serie o el proceso de impresión. */
  pairSrc?: string;
  pairAlt?: string;
  pairLabel?: string;
  /** Relación de aspecto fija (ancho/alto) para fotos verticales u otras que no sean 16:10 —
   *  sin esto, MediaFrame las recorta fuerte con object-cover. Si no se pasa, usa el default. */
  ratio?: string;
  pairRatio?: string;
}

const items: GalleryItem[] = [
  {
    src: "/images/trofeo-nankang.jpeg",
    title: "Trofeos Nankang",
    desc: "Serie de dieciocho trofeos para el campeonato, con base texturada, el logo del sponsor grabado en relieve y una placa distinta por categoría.",
    category: "Automovilismo",
    alt: "Serie de trofeos impresos en 3D con base texturada para el campeonato Nankang",
    label: "Serie de 18",
    specs: [
      { k: "Cantidad", v: "18" },
      { k: "Terminación", v: "Base texturada + logo en relieve" },
      { k: "Rubro", v: "Automovilismo" },
    ],
    pairSrc: "/images/trofeo-nankang-pole-minicas.jpg",
    pairAlt: "Otro trofeo de la misma serie Nankang, con la placa grabada para la categoría Mini Cas",
    pairLabel: "Otra unidad",
    // Fotos verticales (piloto sosteniendo la rueda arriba de la cabeza): sin esto se recortan mal.
    ratio: "0.6",
    pairRatio: "0.75",
  },
  {
    src: "/images/soporte-aim-solo2.jpg",
    video: "/videos/soporte-aim-solo2.mp4",
    title: "Soportes de telemetría a medida",
    desc: "Soporte para el display AiM Solo 2 y soporte para mejorar el ángulo de visión del Lisso, impresos en PETG por su resistencia. Diseñados a medida para autos de competición.",
    category: "Automovilismo",
    alt: "Soporte impreso en PETG para el display AiM Solo 2 montado en un auto de competición",
    label: "PETG",
    specs: [
      { k: "Material", v: "PETG" },
      { k: "Piezas", v: "2 (AiM Solo 2 + Lisso)" },
      { k: "Diseño", v: "A medida" },
    ],
  },
  {
    src: "/images/estuche-aim-solo2.jpg",
    video: "/videos/estuche-aim-solo2.mp4",
    title: "Estuches a medida para AiM Solo 2 y cámara",
    desc: "Estuche rígido con espuma recortada a medida para guardar el AiM Solo 2 junto con una cámara de acción, con el nombre del piloto grabado en la tapa. Ya lo hicimos para varios pilotos.",
    category: "Automovilismo",
    alt: "Estuche rígido personalizado con el nombre del piloto grabado, con espuma recortada para el AiM Solo 2 y una cámara de acción",
    label: "A medida",
    specs: [
      { k: "Interior", v: "Espuma recortada a medida" },
      { k: "Personalización", v: "Nombre grabado en la tapa" },
      { k: "Rubro", v: "Automovilismo" },
    ],
  },
  {
    src: "/images/maqueta-arquitectura.jpg",
    title: "Maqueta de arquitectura a escala",
    desc: "Maqueta para una entrega de la carrera de Arquitectura: tres edificios con losas, divisiones de fachada y patios en los techos, impresa en 3D en blanco a partir del archivo de la estudiante.",
    category: "Arquitectura",
    alt: "Maqueta blanca impresa en 3D con un bloque largo de tres pisos y dos edificios de cinco pisos sobre bases planas",
    label: "Escala 1:500",
    specs: [
      { k: "Escala", v: "1:500" },
      { k: "Terminación", v: "Blanco mate" },
      { k: "Uso", v: "Entrega de facultad" },
    ],
    pairSrc: "/images/maqueta-arquitectura-planta.jpg",
    pairAlt: "La misma maqueta vista desde arriba, con los huecos de los patios en los techos",
    pairLabel: "Vista en planta",
    ratio: "0.8",
    pairRatio: "0.8",
  },
  {
    src: "/images/llavero-no-lo-presto.jpg",
    title: "Llaveros para un local de ropa",
    desc: "Tanda de 100 llaveros para el local NO LO PRESTO., bicolor, con la frase y el borde en relieve negro sobre base blanca, con argolla y cadena.",
    category: "Locales y marcas",
    alt: "Llavero rectangular blanco con la frase NO LO PRESTO. en relieve negro, con cadena y argolla plateadas",
    label: "100 unidades",
    specs: [
      { k: "Cantidad", v: "100" },
      { k: "Terminación", v: "Bicolor, letras en relieve" },
      { k: "Incluye", v: "Argolla y cadena" },
    ],
    pairSrc: "/images/llavero-no-lo-presto-colgando.jpg",
    pairAlt: "El mismo llavero colgando de un gancho desde su argolla",
    pairLabel: "Colgando",
    ratio: "0.8",
    pairRatio: "0.8",
  },
  {
    src: "/images/llavero-mc-racing.jpg",
    title: "Llaveros personalizados",
    desc: "Tanda de 500 llaveros con diseño 100% a medida del logo del cliente, terminados en menos de una semana.",
    category: "Personalizados",
    alt: "Tanda de llaveros personalizados con el logo de MC Racing",
    label: "500 unidades",
    specs: [
      { k: "Cantidad", v: "500" },
      { k: "Plazo", v: "Menos de una semana" },
      { k: "Diseño", v: "100% propio" },
    ],
  },
  {
    src: "/images/trofeo-piloto-dorado.jpg",
    title: "Trofeo piloto en acabado dorado",
    desc: "Trofeo a medida para un cliente de automovilismo: figura de piloto de pie con las manos en alto, en acabado metalizado dorado, sobre base circular negra.",
    category: "Automovilismo",
    alt: "Trofeo de un piloto de pie con las manos en alto, en acabado metalizado dorado",
    label: "Acabado dorado",
    specs: [
      { k: "Acabado", v: "Metalizado dorado" },
      { k: "Base", v: "Circular, negra" },
      { k: "Rubro", v: "Automovilismo" },
    ],
    pairSrc: "/images/trofeo-piloto-dorado-impresion.jpg",
    pairAlt: "El mismo trofeo recién terminado, todavía sobre la base de la impresora 3D",
    pairLabel: "Recién impreso",
    // Foto principal casi cuadrada + foto del proceso, vertical: mismo motivo que el caso anterior.
    ratio: "1",
    pairRatio: "0.6",
  },
];

/** Solo la primera oración: la ficha completa queda en el lightbox. */
const firstSentence = (t: string) => t.split(/(?<=\.)\s/)[0];

/** Para cada trabajo: qué se pide por WhatsApp y a qué página de servicio lleva "Ver más". */
const PEDIDO: Record<string, { tema: string; servicio: string; nombre: string }> = {
  "Trofeos Nankang": { tema: "trofeos como los Nankang", servicio: "trofeos-personalizados-3d", nombre: "trofeos" },
  "Soportes de telemetría a medida": { tema: "un soporte a medida como el del AiM Solo 2", servicio: "repuestos-3d-autos-de-carrera", nombre: "piezas para autos de carrera" },
  "Estuches a medida para AiM Solo 2 y cámara": { tema: "un estuche a medida como el del AiM Solo 2", servicio: "repuestos-3d-autos-de-carrera", nombre: "piezas para autos de carrera" },
  "Maqueta de arquitectura a escala": { tema: "una maqueta de arquitectura", servicio: "maquetas-de-arquitectura-3d", nombre: "maquetas" },
  "Llaveros para un local de ropa": { tema: "llaveros para mi local", servicio: "llaveros-personalizados-3d", nombre: "llaveros" },
  "Llaveros personalizados": { tema: "llaveros personalizados con mi logo", servicio: "llaveros-personalizados-3d", nombre: "llaveros" },
  "Trofeo piloto en acabado dorado": { tema: "un trofeo a medida como el del piloto dorado", servicio: "trofeos-personalizados-3d", nombre: "trofeos" },
};

/* Capa extra de scanlines que se suma a la de MediaFrame (.04) en hover → ~.06 total. */
const HOVER_LINES: CSSProperties = {
  "--layer-sp": "7px",
  "--layer-o": "0.02",
  transitionTimingFunction: "var(--ease-mech)",
} as CSSProperties;

const HOVER_EASE: CSSProperties = { transitionTimingFunction: "var(--ease-mech)" };

type GalleryMediaProps = {
  src: string;
  video?: string;
  alt: string;
  category?: string;
  hoverLabel: string;
  hoverFx: boolean;
  onOpen: () => void;
  playLabel?: string;
  sizes: string;
  /** Relación de aspecto fija (ver GalleryItem.ratio). Si no se pasa, usa el default responsive. */
  ratio?: string;
};

/** Un marco de media (foto o video) con TiltCard + rótulo en hover. Reutilizado para el caso
 * simple y para el par de fotos en paralelo (díptico). */
function GalleryMedia({ src, video, alt, category, hoverLabel, hoverFx, onOpen, playLabel, sizes, ratio }: GalleryMediaProps) {
  return (
    <TiltCard max={5} glare>
      <div className="group/gal relative">
        <MediaFrame
          src={src}
          video={video}
          poster={video ? src : undefined}
          alt={alt}
          // MediaFrame necesita un ratio en el marco. Sin override: 4/3 (1.3333) en mobile,
          // 16/10 (1.6) desde lg, vía la variable. Con override (fotos verticales o cuadradas
          // que "cover" recortaría mal), un número fijo en las dos resoluciones.
          ratio={ratio ?? "var(--gal-ratio, 1.6)"}
          className={ratio ? undefined : "[--gal-ratio:1.3333] lg:[--gal-ratio:1.6]"}
          sizes={sizes}
          quality={80}
          category={category}
          badge={video ? "Video" : undefined}
          preload="none"
          playLabel={playLabel}
          onOpen={onOpen}
        />

        {hoverFx && (
          <>
            {/* Scanlines: se sacan en video — contra el movimiento generan un moiré tipo
                "cuadraditos" que queda feo. En fotos estáticas quedan bien. */}
            {!video && (
              <div
                aria-hidden="true"
                className="layer-lines layer-lines--nofade pointer-events-none absolute inset-0 rounded-[var(--r-lg)] opacity-0 transition-opacity duration-[500ms] group-hover/gal:opacity-100"
                style={HOVER_LINES}
              />
            )}
            {/* Borde: --line-1 → --line-3 */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[var(--r-lg)] border opacity-0 transition-opacity duration-[500ms] group-hover/gal:opacity-100"
              style={{ ...HOVER_EASE, borderColor: "var(--line-3)" }}
            />
            {/* Rótulo mono abajo a la izquierda (a la derecha del play si hay video) */}
            <span
              aria-hidden="true"
              className={`font-mono-tech pointer-events-none absolute bottom-4 flex h-10 translate-y-1 items-center text-[11px] uppercase tracking-[0.18em] opacity-0 transition-[opacity,translate,transform] duration-[500ms] group-hover/gal:translate-y-0 group-hover/gal:opacity-100 ${
                video ? "left-16" : "left-4"
              }`}
              style={{ ...HOVER_EASE, color: "var(--tx-2)" }}
            >
              {hoverLabel}
            </span>
          </>
        )}
      </div>
    </TiltCard>
  );
}

/**
 * Portfolio · 02. Cinco casos reales en layout editorial de 12 columnas (media 7 / ficha 4,
 * alternando lados), sin riel central. Media via MediaFrame (video con preload none, poster,
 * play/pause por IntersectionObserver), ficha con SpecTable, TiltCard + rótulo en hover solo
 * con puntero fino, número de caso fuera de la foto y Lightbox con navegación. Un caso puede
 * traer una segunda foto en paralelo (díptico): otra unidad de la misma serie o el proceso.
 */
export default function Gallery() {
  const fine = usePointerFine();
  const reduced = useReducedMotionSafe();
  // Efectos de hover: no se degradan en touch / reduced-motion, directamente no se montan.
  const hoverFx = fine && !reduced;

  // `index`/`sub` sobreviven al cierre para que el contenido no cambie durante la animación de
  // salida. `sub` distingue la foto principal de la segunda foto en paralelo (si el caso la tiene).
  const [lightbox, setLightbox] = useState<{ open: boolean; index: number; sub: "main" | "pair" }>({
    open: false,
    index: 0,
    sub: "main",
  });

  // Callbacks estables: Lightbox los tiene como deps de su efecto (foco + scroll lock).
  const openAt = useCallback((i: number, sub: "main" | "pair" = "main") => setLightbox({ open: true, index: i, sub }), []);
  const close = useCallback(() => setLightbox((s) => ({ ...s, open: false })), []);
  const prev = useCallback(
    () => setLightbox((s) => ({ ...s, index: (s.index - 1 + items.length) % items.length, sub: "main" })),
    []
  );
  const next = useCallback(
    () => setLightbox((s) => ({ ...s, index: (s.index + 1) % items.length, sub: "main" })),
    []
  );

  const currentItem = items[lightbox.index];
  const current =
    lightbox.sub === "pair" && currentItem.pairSrc
      ? { src: currentItem.pairSrc, video: undefined as string | undefined, alt: currentItem.pairAlt ?? currentItem.alt }
      : { src: currentItem.src, video: currentItem.video, alt: currentItem.alt };

  return (
    <Section id="galeria" tone="base" labelledBy="galeria-title">
      <SectionHeading
        index="02"
        eyebrow="Portfolio"
        titleId="galeria-title"
        title="Trabajos que ya salieron de la impresora"
        lead="Casos reales: 18 trofeos para un campeonato, 500 llaveros para MC Racing en menos de una semana y 100 para un local de ropa."
      />

      <ol role="list" className="m-0 flex list-none flex-col p-0" style={{ rowGap: "clamp(4rem, 2.5rem + 5vw, 7rem)" }}>
        {items.map((item, i) => {
          const flip = i % 2 === 1;
          return (
            <li key={item.title} className="lg:grid lg:grid-cols-12 lg:items-center lg:gap-x-6">
              {/* Media: 7 columnas, alternando lado. Con pairSrc: dos fotos lado a lado (díptico). */}
              <div className={`lg:col-span-7 lg:row-start-1 ${flip ? "lg:col-start-6" : "lg:col-start-1"}`}>
                {item.pairSrc ? (
                  <div className="grid grid-cols-2 gap-3">
                    <GalleryMedia
                      src={item.src}
                      video={item.video}
                      alt={item.alt}
                      category={item.category}
                      hoverLabel={item.label}
                      hoverFx={hoverFx}
                      onOpen={() => openAt(i, "main")}
                      playLabel={item.video ? `Reproducir video de ${item.title}` : undefined}
                      sizes="(max-width: 1024px) 50vw, 29vw"
                      ratio={item.ratio}
                    />
                    <GalleryMedia
                      src={item.pairSrc}
                      alt={item.pairAlt ?? item.alt}
                      hoverLabel={item.pairLabel ?? item.label}
                      hoverFx={hoverFx}
                      onOpen={() => openAt(i, "pair")}
                      sizes="(max-width: 1024px) 50vw, 29vw"
                      ratio={item.pairRatio ?? item.ratio}
                    />
                  </div>
                ) : (
                  <GalleryMedia
                    src={item.src}
                    video={item.video}
                    alt={item.alt}
                    category={item.category}
                    hoverLabel={item.label}
                    hoverFx={hoverFx}
                    onOpen={() => openAt(i, "main")}
                    playLabel={item.video ? `Reproducir video de ${item.title}` : undefined}
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    ratio={item.ratio}
                  />
                )}
              </div>

              {/* Ficha: 4 columnas, del lado opuesto */}
              <div className={`mt-5 lg:col-span-4 lg:row-start-1 lg:mt-0 ${flip ? "lg:col-start-1" : "lg:col-start-9"}`}>
                <Stagger wrap start={0.1} step={0.08}>
                  <h3 className="t-h3 m-0 text-white">{item.title}</h3>
                  <p className="t-body m-0 mt-3 max-w-[40ch]">{firstSentence(item.desc)}</p>
                  {PEDIDO[item.title] && (
                    <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                      <a
                        href={whatsappUrl(mensajeCotizar(PEDIDO[item.title].tema))}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 py-2 font-medium text-white transition-colors duration-200 hover:bg-white hover:text-black"
                        style={{ borderColor: "var(--line-2)" }}
                      >
                        Quiero algo así <span aria-hidden="true">→</span>
                        <span className="sr-only"> (abre WhatsApp en una pestaña nueva)</span>
                      </a>
                      <Link
                        href={`/servicios/${PEDIDO[item.title].servicio}`}
                        className="-my-2 py-2 underline underline-offset-4 transition-colors duration-200 hover:text-white"
                        style={{ color: "var(--tx-3)" }}
                      >
                        Más sobre {PEDIDO[item.title].nombre}
                      </Link>
                    </div>
                  )}
                </Stagger>
              </div>
            </li>
          );
        })}
      </ol>

      <Lightbox
        open={lightbox.open}
        onClose={close}
        onPrev={prev}
        onNext={next}
        index={lightbox.index}
        total={items.length}
        src={current.src}
        video={current.video}
        alt={current.alt}
        title={currentItem.title}
        caption={`${currentItem.category} — ${currentItem.desc}`}
        action={
          PEDIDO[currentItem.title] && (
            <a
              href={whatsappUrl(mensajeCotizar(PEDIDO[currentItem.title].tema))}
              target="_blank"
              rel="noopener noreferrer"
              className="snj-btn snj-btn--whatsapp snj-btn--md"
            >
              Quiero algo así
              <span className="sr-only"> (abre WhatsApp en una pestaña nueva)</span>
            </a>
          )
        }
      />
    </Section>
  );
}
