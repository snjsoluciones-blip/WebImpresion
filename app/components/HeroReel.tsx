// Tira de trabajos reales que pasa sola abajo de la portada: lo primero que se ve ya muestra qué hacemos.
// Es CSS puro (sin JS por cuadro): la lista va dos veces y se corre la mitad, así el loop no tiene salto.
import Image from "next/image";

const TRABAJOS = [
  { src: "/images/trofeo-nankang-pole-minicas.jpg", label: "Trofeos Nankang", alt: "Trofeo Nankang impreso en 3D con la placa de la categoría" },
  { src: "/images/llavero-mc-racing.jpg", label: "500 llaveros MC Racing", alt: "Llaveros personalizados de MC Racing impresos en 3D" },
  { src: "/images/soporte-aim-solo2.jpg", label: "Soporte de telemetría", alt: "Soporte a medida para el display AiM Solo 2, impreso en PETG" },
  { src: "/images/trofeo-piloto-dorado.jpg", label: "Trofeo dorado", alt: "Trofeo de un piloto en acabado metalizado dorado" },
  { src: "/images/maqueta-arquitectura.jpg", label: "Maqueta 1:500", alt: "Maqueta de arquitectura a escala impresa en 3D" },
  { src: "/images/llavero-no-lo-presto.jpg", label: "Llaveros para un local", alt: "Llaveros bicolor para el local NO LO PRESTO., impresos en 3D" },
  { src: "/images/estuche-aim-solo2.jpg", label: "Estuche a medida", alt: "Estuche rígido a medida para AiM Solo 2 y cámara" },
  { src: "/images/float-llavero-castrol.jpg", label: "Llavero Castrol", alt: "Llavero con forma de bidón Castrol, impreso en 3D" },
] as const;

export default function HeroReel() {
  return (
    <div
      className="hero-reel relative z-20 w-full overflow-hidden"
      aria-label="Algunos trabajos que hicimos"
      role="region"
    >
      <ul className="hero-reel-pista m-0 flex w-max list-none gap-3 p-0 sm:gap-4">
        {[...TRABAJOS, ...TRABAJOS].map((t, i) => (
          <li
            key={i}
            aria-hidden={i >= TRABAJOS.length ? true : undefined}
            className="relative aspect-[4/5] shrink-0 overflow-hidden rounded-[var(--r-lg)] lg:aspect-[4/3]"
            style={{
              width: "clamp(132px, 15vw, 200px)",
              border: "1px solid var(--line-2)",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.25), 0 18px 40px rgba(0,0,0,0.45)",
            }}
          >
            <Image
              src={t.src}
              alt={i >= TRABAJOS.length ? "" : t.alt}
              fill
              sizes="(max-width: 640px) 36vw, 220px"
              quality={70}
              loading={i < 4 ? "eager" : "lazy"}
              className="object-cover"
            />
            <span
              className="absolute bottom-2 left-2 right-2 truncate rounded-full px-2.5 py-1 text-[11px] font-medium text-white sm:text-xs"
              style={{
                background: "rgba(10,10,12,0.5)",
                border: "1px solid rgba(255,255,255,0.16)",
                backdropFilter: "blur(14px) saturate(160%)",
                WebkitBackdropFilter: "blur(14px) saturate(160%)",
              }}
            >
              {t.label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
