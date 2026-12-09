"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import {
  Hairline,
  LayerLines,
  MonoLabel,
  Reveal,
  STAGGER,
  useMediaQuery,
  useReducedMotionSafe,
} from "./ui";

/* --------------------------------------------------------------------------
   Los tres pasos reales de un pedido (antes eran frases genéricas).
   -------------------------------------------------------------------------- */
const CHAPTERS = [
  { kicker: "01 / Nos escribís", text: "Mandanos foto, medidas o archivo" },
  { kicker: "02 / La diseñamos", text: "La modelamos y elegimos el material con vos" },
  { kicker: "03 / Te llega", text: "La imprimimos y te la enviamos" },
] as const;

type TextRange = readonly [fadeInStart: number, peakStart: number, peakEnd: number, fadeOutEnd: number];

// Rangos de opacidad por capítulo. Están afinados: no cambiar.
const TEXT_RANGES: readonly TextRange[] = [
  [0, 0.08, 0.3, 0.42],
  [0.42, 0.52, 0.72, 0.82],
  [0.82, 0.9, 1.0, 1.0],
];

const TOTAL_LAYERS = 300;
/** Cuadros del trofeo Nankang armándose (render de Blender, fondo transparente). */
const FRAMES = 160;
const frameSrc = (i: number) => `/trofeo/${String(i).padStart(3, "0")}.webp`;
/** 0.35 se sentía nervioso. */
const SCRUB = 0.6;
/** Distancia a la que se empiezan a bajar todos los cuadros del trofeo. */
const NEAR_ROOT_MARGIN = "200% 0px";

const getTextOpacity = (progress: number, range: TextRange) => {
  const [fi, ps, pe, fo] = range;
  if (progress < fi || progress > fo) return 0;
  if (progress < ps) return (progress - fi) / (ps - fi);
  if (progress <= pe) return 1;
  if (progress <= fo) return 1 - (progress - pe) / (fo - pe);
  return 0;
};

const getTextY = (progress: number, range: TextRange) => {
  const [fi, ps] = range;
  if (progress < fi) return 16;
  if (progress < ps) {
    const t = (progress - fi) / (ps - fi);
    return 16 * (1 - t);
  }
  return 0;
};

const layerLabel = (progress: number) =>
  "CAPA " + String(Math.round(progress * TOTAL_LAYERS)).padStart(3, "0") + " / " + TOTAL_LAYERS;

// Misma fórmula que staggerDelay() de ui/motion.ts (escalera "líneas", tope de 6).
// Local porque el parámetro `step` de staggerDelay está tipado como el literal 0.07.
const chapterDelay = (i: number) => Math.min(i, STAGGER.max) * STAGGER.line;

/* --------------------------------------------------------------------------
   Estilos compartidos entre el modo scrub y el fallback.
   -------------------------------------------------------------------------- */
const VIDEO_STYLE: CSSProperties = {};

// Texto alineado a la izquierda → el lado izquierdo es el más oscuro; la viñeta radial
// garantiza contraste en cualquier frame del video.
const OVERLAY_STYLE: CSSProperties = {
  background: [
    "radial-gradient(120% 90% at 50% 50%, transparent 55%, rgba(8,8,8,0.6) 100%)",
    "linear-gradient(90deg, rgba(8,8,8,0.7) 0%, rgba(8,8,8,0) 50%)",
  ].join(", "),
};

const FADE_TOP_STYLE: CSSProperties = { background: "linear-gradient(180deg, var(--srf-1), transparent)" };
const FADE_BOTTOM_STYLE: CSSProperties = { background: "linear-gradient(0deg, var(--srf-1), transparent)" };

const KICKER_CLASS = "font-mono-tech text-[11px] uppercase tracking-[0.18em] leading-none";

/* --------------------------------------------------------------------------
   Modo scrub (puntero fino, sin reduced-motion): el único pin del sitio.
   -------------------------------------------------------------------------- */
function ScrubChapters({ onFail }: { onFail: () => void }) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const text1Ref = useRef<HTMLDivElement>(null);
  const text2Ref = useRef<HTMLDivElement>(null);
  const text3Ref = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !section || !ctx) return;

    let cancelled = false;
    // Progreso del scroll dentro de la sección (0 a 1), suavizado ("scrub" que alcanza al dedo en ~SCRUB s).
    let target = 0;
    let progress = 0;
    let raf = 0;
    let lastT = 0;
    let drawn = -1;

    const textEls = [text1Ref.current, text2Ref.current, text3Ref.current];
    const counter = counterRef.current;
    const bar = barRef.current;

    // Cuadros del trofeo: el primero enseguida, el resto cuando la sección se acerca.
    const frames: HTMLImageElement[] = new Array(FRAMES);
    const load = (i: number) => {
      if (frames[i]) return frames[i];
      const img = new Image();
      img.decoding = "async";
      img.src = frameSrc(i);
      img.onload = () => {
        if (!cancelled && drawn !== -1 && Math.abs(i - Math.round(progress * (FRAMES - 1))) < 3) {
          drawn = -1;
          draw(progress);
        }
      };
      frames[i] = img;
      return img;
    };

    // Dibuja el cuadro pedido o, si todavía no llegó, el cargado más cercano.
    const draw = (p: number) => {
      const want = Math.round(p * (FRAMES - 1));
      let idx = -1;
      for (let d = 0; d < FRAMES; d++) {
        for (const j of [want - d, want + d]) {
          const f = j >= 0 && j < FRAMES ? frames[j] : undefined;
          if (f && f.complete && f.naturalWidth) {
            idx = j;
            break;
          }
        }
        if (idx !== -1) break;
      }
      if (idx === -1 || idx === drawn) return;
      const img = frames[idx];
      if (canvas.width !== img.naturalWidth) {
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      drawn = idx;
    };

    // Capítulos, contador y barra: escritura directa por ref, sin setState por frame.
    const paint = (p: number) => {
      textEls.forEach((el, i) => {
        if (!el) return;
        el.style.opacity = String(getTextOpacity(p, TEXT_RANGES[i]));
        el.style.transform = `translateY(${getTextY(p, TEXT_RANGES[i])}px)`;
      });
      if (counter) counter.textContent = layerLabel(p);
      if (bar) bar.style.transform = `scaleX(${p})`;
      draw(p);
    };

    const measure = () => {
      const r = section.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      target = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
    };
    const tick = (t: number) => {
      const dt = lastT ? Math.min(t - lastT, 100) : 16;
      lastT = t;
      const alpha = 1 - Math.exp(-dt / ((SCRUB * 1000) / 4));
      progress += (target - progress) * alpha;
      if (Math.abs(target - progress) < 0.0005) progress = target;
      paint(progress);
      raf = progress === target ? 0 : requestAnimationFrame(tick);
    };
    const onScroll = () => {
      measure();
      if (!raf) {
        lastT = 0;
        raf = requestAnimationFrame(tick);
      }
    };

    const first = load(0);
    first.onerror = () => {
      if (!cancelled && progress === 0) onFail();
    };
    first.addEventListener("load", () => !cancelled && draw(progress));

    measure();
    progress = target;
    paint(progress);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        near.disconnect();
        if (cancelled) return;
        // De a saltos primero (se ve algo en todo el recorrido) y después se completan los huecos.
        for (const step of [16, 4, 1]) for (let i = 0; i < FRAMES; i += step) load(i);
      },
      { rootMargin: NEAR_ROOT_MARGIN }
    );
    near.observe(section);

    if ("fonts" in document) {
      void document.fonts.ready.then(() => {
        if (!cancelled) onScroll();
      });
    }

    return () => {
      cancelled = true;
      near.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [onFail]);

  const refs = [text1Ref, text2Ref, text3Ref];

  return (
    <section
      ref={sectionRef}
      id="precision"
      aria-label="Así se arma un trofeo, capa por capa"
      className="relative h-[300vh]"
      style={{ background: "var(--srf-1)" }}
    >
      {/* Viewport fijado */}
      <div className="sticky top-0 h-svh overflow-hidden" style={{ background: "var(--srf-1)" }}>
        {/* Trofeo Nankang armándose: del lado derecho, el texto queda a la izquierda */}
        <div aria-hidden="true" className="absolute inset-y-0 right-0 flex w-full items-center justify-end md:w-[62%]">
          <canvas
            ref={canvasRef}
            width={600}
            height={800}
            className="h-[92%] w-auto max-w-full object-contain"
          />
        </div>

        <div aria-hidden="true" className="absolute inset-0" style={OVERLAY_STYLE} />
        <LayerLines opacity={0.035} />

        {/* Capítulos: apilados en la misma celda de grilla, centrados verticalmente */}
        <div className="absolute inset-0 flex items-center">
          <div className="shell">
            <div className="grid">
              {CHAPTERS.map((chapter, i) => (
                <div
                  key={chapter.text}
                  ref={refs[i]}
                  className="col-start-1 row-start-1 self-center will-change-[transform,opacity]"
                  style={{ opacity: 0, transform: "translateY(16px)" }}
                >
                  <MonoLabel rule>{chapter.kicker}</MonoLabel>
                  <p className="t-h2 mt-5 max-w-[16ch] text-white md:mt-6">{chapter.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Indicador de capa + barra de progreso (escritos por ref) */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0">
          <div className="shell flex items-end justify-between gap-4 pb-6 md:pb-8">
            <span ref={counterRef} className={KICKER_CLASS} style={{ color: "var(--tx-5)" }}>
              {layerLabel(0)}
            </span>
            <span className={`${KICKER_CLASS} hidden sm:inline`} style={{ color: "var(--tx-5)" }}>
              Trofeo Nankang · Impreso en SNJ
            </span>
          </div>
          <div className="h-px w-full" style={{ background: "var(--line-2)" }}>
            <div
              ref={barRef}
              className="h-full w-full origin-left bg-white will-change-transform"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        </div>
      </div>

      {/* Degradados de 120px: sin corte duro contra Services y Gallery */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[120px]" style={FADE_TOP_STYLE} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[120px]"
        style={FADE_BOTTOM_STYLE}
      />
    </section>
  );
}

/* --------------------------------------------------------------------------
   Fallback sin scrub: touch, reduced-motion o video que nunca resolvió.
   Sección de altura normal, sin sticky, con los tres capítulos apilados.
   -------------------------------------------------------------------------- */
function StaticChapters({ loop }: { loop: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  // En touch (sin reduced-motion) el video hace loop, pero solo mientras está a la vista.
  useEffect(() => {
    const video = videoRef.current;
    if (!loop || !video) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting);
        if (visible) {
          void video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.3 }
    );
    io.observe(video);

    return () => {
      io.disconnect();
      video.pause();
    };
  }, [loop]);

  return (
    <section
      id="precision"
      aria-label="Precisión en cada capa"
      className="relative overflow-hidden"
      style={{ paddingBlock: "var(--pad-y)", background: "var(--srf-1)" }}
    >
      <div aria-hidden="true" className="absolute inset-0">
        <LayerLines opacity={0.035} />
        <div className="absolute inset-x-0 top-0 h-[120px]" style={FADE_TOP_STYLE} />
        <div className="absolute inset-x-0 bottom-0 h-[120px]" style={FADE_BOTTOM_STYLE} />
      </div>

      <div className="shell relative grid items-center gap-10 md:grid-cols-[1fr_minmax(0,420px)]">
        <video
          ref={videoRef}
          src="/videos/trofeo-armado.mp4"
          poster="/images/trofeo-armado.jpg"
          className="mx-auto aspect-[3/4] w-full max-w-[360px] object-contain md:order-2 md:max-w-none"
          style={VIDEO_STYLE}
          muted
          playsInline
          loop={loop}
          preload={loop ? "metadata" : "none"}
          disablePictureInPicture
          aria-label="Trofeo Nankang armándose capa por capa"
        />
        <ol className="flex flex-col">
          {CHAPTERS.map((chapter, i) => (
            <li key={chapter.text}>
              {i > 0 && <Hairline animate className="my-10 md:my-14" />}
              <Reveal delay={chapterDelay(i)}>
                <MonoLabel rule>{chapter.kicker}</MonoLabel>
                <p className="t-h2 mt-5 max-w-[16ch] text-white md:mt-6">{chapter.text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------------
   Sección #precision. Decide el modo una sola vez por cambio de media query;
   los hooks de matchMedia devuelven false en SSR y se corrigen al hidratar.
   -------------------------------------------------------------------------- */
export default function VideoScrollSection() {
  const reduced = useReducedMotionSafe();
  const coarse = useMediaQuery("(pointer: coarse)", false);
  const [videoFailed, setVideoFailed] = useState(false);
  const onFail = useCallback(() => setVideoFailed(true), []);

  if (reduced || coarse || videoFailed) {
    return <StaticChapters loop={coarse && !reduced && !videoFailed} />;
  }
  return <ScrubChapters onFail={onFail} />;
}
