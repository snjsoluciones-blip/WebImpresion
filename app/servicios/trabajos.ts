// Fotos de trabajos reales (las mismas de la galería de la home) para mostrar en cada página de servicio.
// Regla: solo trabajos que ya están publicados; nada de fotos de stock ni renders.

export interface Trabajo {
  src: string;
  alt: string;
  /** Texto corto debajo de la foto. */
  titulo: string;
}

const T = {
  nankang: {
    src: "/images/trofeo-nankang.jpeg",
    alt: "Serie de trofeos impresos en 3D con base texturada para el campeonato Nankang",
    titulo: "Serie de 18 trofeos Nankang",
  },
  nankangMinicas: {
    src: "/images/trofeo-nankang-pole-minicas.jpg",
    alt: "Trofeo de la serie Nankang con la placa grabada para la categoría Mini Cas",
    titulo: "Placa distinta por categoría",
  },
  pilotoDorado: {
    src: "/images/trofeo-piloto-dorado.jpg",
    alt: "Trofeo de un piloto de pie con las manos en alto, en acabado metalizado dorado",
    titulo: "Trofeo piloto en acabado dorado",
  },
  pilotoImpresion: {
    src: "/images/trofeo-piloto-dorado-impresion.jpg",
    alt: "El trofeo del piloto recién terminado, todavía sobre la base de la impresora 3D",
    titulo: "Recién salido de la impresora",
  },
  soporteAim: {
    src: "/images/soporte-aim-solo2.jpg",
    alt: "Soporte impreso en PETG para el display AiM Solo 2 montado en un auto de competición",
    titulo: "Soporte para AiM Solo 2, en PETG",
  },
  estucheAim: {
    src: "/images/estuche-aim-solo2.jpg",
    alt: "Estuche rígido con espuma recortada para el AiM Solo 2 y una cámara, con el nombre del piloto grabado",
    titulo: "Estuche a medida con el nombre del piloto",
  },
  maqueta: {
    src: "/images/maqueta-arquitectura.jpg",
    alt: "Maqueta blanca impresa en 3D con un bloque de tres pisos y dos edificios de cinco pisos",
    titulo: "Maqueta para la carrera de Arquitectura",
  },
  maquetaPlanta: {
    src: "/images/maqueta-arquitectura-planta.jpg",
    alt: "La misma maqueta vista desde arriba, con los huecos de los patios en los techos",
    titulo: "Vista desde arriba",
  },
  maquetaFachadas: {
    src: "/images/maqueta-arquitectura-fachadas.jpg",
    alt: "Detalle de las fachadas de la maqueta, con losas de bordes curvos y divisores verticales",
    titulo: "Detalle de losas y fachadas",
  },
  mcRacing: {
    src: "/images/llavero-mc-racing.jpg",
    alt: "Tanda de llaveros personalizados con el logo de MC Racing",
    titulo: "500 llaveros para MC Racing",
  },
  noLoPresto: {
    src: "/images/llavero-no-lo-presto.jpg",
    alt: "Llavero blanco con la frase NO LO PRESTO. en relieve negro, con cadena y argolla",
    titulo: "Llaveros para un local de ropa",
  },
  noLoPrestoColgando: {
    src: "/images/llavero-no-lo-presto-colgando.jpg",
    alt: "El mismo llavero colgando de un gancho desde su argolla",
    titulo: "Texto en relieve, en dos colores",
  },
  gopro: {
    src: "/images/float-estuche-valen.jpg",
    alt: "Estuche GoPro impreso en 3D junto a llaveros con la marca Castrol, uno con forma de auto de carrera",
    titulo: "Estuche GoPro y llaveros Castrol",
  },
} satisfies Record<string, Trabajo>;

/** Qué trabajos mostrar en cada página de servicio (por slug). Escaneo 3D queda sin fotos hasta tener una real. */
export const TRABAJOS: Record<string, Trabajo[]> = {
  "impresion-3d-pacheco": [T.nankang, T.soporteAim, T.maqueta, T.mcRacing],
  "impresion-3d-zona-norte": [T.mcRacing, T.maqueta, T.pilotoDorado, T.estucheAim],
  "imprimir-archivo-stl": [T.maqueta, T.pilotoImpresion, T.maquetaPlanta, T.nankang],
  "modelado-3d-a-medida": [T.soporteAim, T.estucheAim, T.pilotoDorado, T.nankangMinicas],
  "repuestos-3d-autos-de-carrera": [T.soporteAim, T.estucheAim, T.nankang, T.nankangMinicas],
  "trofeos-personalizados-3d": [T.nankang, T.nankangMinicas, T.pilotoDorado, T.pilotoImpresion],
  "llaveros-personalizados-3d": [T.mcRacing, T.noLoPresto, T.gopro, T.noLoPrestoColgando],
  "maquetas-de-arquitectura-3d": [T.maqueta, T.maquetaPlanta, T.maquetaFachadas],
  "merchandising-empresas-y-locales": [T.mcRacing, T.noLoPresto, T.nankang, T.estucheAim],
  "regalos-empresariales-fin-de-anio": [T.mcRacing, T.noLoPresto, T.pilotoDorado, T.estucheAim],
  "repuestos-3d": [T.soporteAim, T.estucheAim],
};
