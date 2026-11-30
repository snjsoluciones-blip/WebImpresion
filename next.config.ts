import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Calidades usadas por la web pública (galería 80, renders técnicos 70).
    qualities: [70, 75, 80],
  },
  // Juegos estáticos: "Taller SNJ 3D" en public/juego y "Fulbito SNJ" en public/juego/fulbito.
  async redirects() {
    return [{ source: "/fulbito", destination: "/juego/fulbito", permanent: false }];
  },
  async rewrites() {
    return [
      { source: "/juego", destination: "/juego/index.html" },
      { source: "/juego/panel", destination: "/juego/panel/index.html" },
      { source: "/juego/fulbito", destination: "/juego/fulbito/index.html" },
    ];
  },
};

export default nextConfig;
