import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Calidades usadas por la web pública (galería 80, renders técnicos 70).
    qualities: [70, 75, 80],
  },
  // Juegos estáticos: "Taller SNJ 3D" en public/juego y "Fulbito SNJ" en public/fulbito.
  async rewrites() {
    return [
      { source: "/juego", destination: "/juego/index.html" },
      { source: "/juego/panel", destination: "/juego/panel/index.html" },
      { source: "/fulbito", destination: "/fulbito/index.html" },
    ];
  },
};

export default nextConfig;
