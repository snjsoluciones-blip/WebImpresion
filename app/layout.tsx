import type { Metadata } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import PostHog from "./components/PostHog";
import "./globals.css";

// Tipografías guardadas en el proyecto (app/fonts, subconjunto latin de Google Fonts):
// así el build no depende de bajarlas de Google, que a veces falla en Vercel.
const inter = localFont({
  src: "./fonts/Inter.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});
const display = localFont({
  src: "./fonts/SpaceGrotesk.woff2",
  weight: "300 700",
  variable: "--font-display",
  display: "swap",
});
const mono = localFont({
  src: "./fonts/JetBrainsMono.woff2",
  weight: "100 800",
  variable: "--font-mono",
  display: "swap",
});

const localBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": "https://www.snjsoluciones.com.ar/#negocio",
  name: "SNJ Soluciones",
  description:
    "Impresión, modelado y escaneo 3D bajo demanda en General Pacheco: subís tu archivo STL o 3MF, o mandás una foto con medidas, y lo imprimimos en PLA, PETG, ABS o TPU, con envíos a todo el país.",
  url: "https://www.snjsoluciones.com.ar",
  telephone: "+5491161256413",
  email: "snjsoluciones@gmail.com",
  image: "https://www.snjsoluciones.com.ar/images/trofeo-nankang.jpeg",
  logo: "https://www.snjsoluciones.com.ar/icon.png",
  address: {
    "@type": "PostalAddress",
    addressLocality: "General Pacheco",
    addressRegion: "Buenos Aires",
    addressCountry: "AR",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: -34.4522,
    longitude: -58.6469,
  },
  areaServed: ["Pacheco", "Tigre", "Zona Norte GBA", "Buenos Aires", "CABA", "Argentina"],
  sameAs: ["https://www.instagram.com/snjsoluciones"],
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    opens: "00:00",
    closes: "23:59",
  },
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Servicios",
    itemListElement: [
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Impresión 3D de archivos STL y 3MF" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Modelado 3D a medida" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Escaneo 3D de piezas" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Repuestos plásticos a medida" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Soportes y estuches para automovilismo" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Trofeos personalizados" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Llaveros personalizados con logo" } },
    ],
  },
  knowsAbout: [
    "Impresión de modelos 3D",
    "Modelado 3D",
    "Escaneo 3D",
    "Repuestos plásticos",
    "Impresión 3D bajo demanda",
    "Impresión 3D",
    "Prototipado rápido",
    "PLA",
    "PETG",
    "ABS",
    "TPU",
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.snjsoluciones.com.ar"),
  title: "Impresión 3D a medida en Pacheco y Zona Norte | SNJ",
  description: "Impresión, modelado y escaneo 3D en General Pacheco. Repuestos, trofeos y llaveros desde tu archivo o una foto. Envíos a todo el país.",
  keywords: "impresión de modelos 3D, modelado 3D, escaneo 3D, repuestos plásticos a medida, diseño 3D a medida, imprimir modelo 3D, impresión 3D bajo demanda, subir archivo STL para imprimir, impresión 3D Argentina, impresión 3D Buenos Aires, impresión 3D Pacheco, impresión 3D Tigre, impresión 3D zona norte, servicio de impresión 3D, repuestos 3D, PLA, PETG, ABS, TPU",
  authors: [{ name: "SNJ Soluciones" }],
  creator: "SNJ Soluciones",
  openGraph: {
    title: "Impresión 3D a medida en Pacheco y Zona Norte | SNJ",
    description: "Impresión, modelado y escaneo 3D en General Pacheco. Repuestos, trofeos y llaveros desde tu archivo o una foto. Envíos a todo el país.",
    url: "https://www.snjsoluciones.com.ar",
    siteName: "SNJ Soluciones",
    locale: "es_AR",
    type: "website",
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: "SNJ Soluciones: impresión 3D a medida en General Pacheco",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Impresión 3D a medida en Pacheco y Zona Norte | SNJ",
    description: "Impresión, modelado y escaneo 3D en General Pacheco. Repuestos, trofeos y llaveros desde tu archivo o una foto. Envíos a todo el país.",
    images: ["/og.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  alternates: {
    canonical: "https://www.snjsoluciones.com.ar",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es-AR"
      className={`${inter.variable} ${display.variable} ${mono.variable} scroll-pt-[88px]`}
    >
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#0a0a0a" />
        <meta name="geo.region" content="AR" />
        <meta name="geo.placename" content="Pacheco, Buenos Aires, Argentina" />
        <meta name="language" content="Spanish" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
        />
      </head>
      <body className={inter.className}>
        {children}
        <Analytics />
        <PostHog />
      </body>
    </html>
  );
}