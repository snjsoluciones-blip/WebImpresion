import type { Reel } from "./types";

// Reels ya programados en Metricool (diciembre 2026). Los videos están guardados en Metricool,
// con link público, así que se pueden ver y compartir sin subirlos a ningún otro lado.
// Se cargan solos la primera vez que se abre la pestaña Reels; después se editan desde ahí.
const V = (n: string) => `https://static.metricool.com/planner/202612/8683546-file-${n}.mp4`;

export const REELS_INICIALES: Reel[] = [
  {
    id: "reel-2026-12-08",
    fecha: "2026-12-08",
    hora: "19:50",
    titulo: "¿Escuchás ese chasquido? Está arruinando la pieza",
    texto: "Algunos filamentos absorben humedad. Por eso los secamos antes de imprimir.",
    video: V("13560979068978151458"),
    instagram: "https://www.instagram.com/reel/DgtHdzOhK7c/",
    eliminadoEn: "",
  },
  {
    id: "reel-2026-12-09",
    fecha: "2026-12-09",
    hora: "10:00",
    titulo: "De un dibujo en una servilleta a una pieza real",
    texto: "Así se diseña una pieza en la computadora, paso a paso. Vos traés la idea, nosotros la diseñamos.",
    video: V("2701013409053955904"),
    instagram: "",
    eliminadoEn: "",
  },
  {
    id: "reel-2026-12-10",
    fecha: "2026-12-10",
    hora: "10:00",
    titulo: "Unos grados de menos y la pieza se parte. Unos de más y se derrite",
    texto: "Cada plástico tiene su temperatura justa.",
    video: V("13790909767382557687"),
    instagram: "",
    eliminadoEn: "",
  },
  {
    id: "reel-2026-12-11",
    fecha: "2026-12-11",
    hora: "10:00",
    titulo: "No necesitás fabricar mil unidades para tener tu producto",
    texto: "Sin molde: podés hacer diez, cincuenta o una sola, y cada una distinta.",
    video: V("1875880852466722117"),
    instagram: "",
    eliminadoEn: "",
  },
  {
    id: "reel-2026-12-12",
    fecha: "2026-12-12",
    hora: "18:00",
    titulo: "Mismo archivo, mismo material, misma impresora… y sale distinta",
    texto: "La posición en la impresora cambia el tiempo, la terminación y la resistencia.",
    video: V("12665705848555377069"),
    instagram: "",
    eliminadoEn: "",
  },
  {
    id: "reel-2026-12-13",
    fecha: "2026-12-13",
    hora: "18:00",
    titulo: "Estas dos piezas son iguales. Una se rompe. La otra no",
    texto: "La diferencia está en el diseño y en cómo van las capas.",
    video: V("3072184714901001307"),
    instagram: "",
    eliminadoEn: "",
  },
  {
    id: "reel-2026-12-14",
    fecha: "2026-12-14",
    hora: "18:00",
    titulo: "Tu logo puede estar en las llaves de todos tus clientes",
    texto: "Llaveros, imanes, carteles, soportes, medallas y trofeos con tu marca, en relieve. Arrancás con pocas unidades.",
    video: V("16751665728280908914"),
    instagram: "",
    eliminadoEn: "",
  },
  {
    id: "reel-2026-12-15",
    fecha: "2026-12-15",
    hora: "10:00",
    titulo: "No tenía plano. No se fabricaba más. Y lo hicimos igual",
    texto: "Medimos, dibujamos en 3D cota por cota, probamos y ajustamos. Si es muy compleja, la escaneamos.",
    video: V("13775496331077503152"),
    instagram: "",
    eliminadoEn: "",
  },
];

/** Momento en que sale el reel (hora de Argentina). */
export function momentoReel(r: Reel): Date {
  return new Date(`${r.fecha}T${r.hora || "00:00"}:00-03:00`);
}
