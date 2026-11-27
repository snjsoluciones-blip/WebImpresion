import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Calidades usadas por la web pública (galería 80, renders técnicos 70).
    qualities: [70, 75, 80],
  },
  // El juego "Taller SNJ 3D" es una página estática en public/juego.
  async rewrites() {
    return [
      { source: "/juego", destination: "/juego/index.html" },
      { source: "/juego/panel", destination: "/juego/panel/index.html" },
    ];
  },
};

export default nextConfig;
