// Un solo lugar para el número y los mensajes de WhatsApp de la web.
// El mensaje deja huecos para completar: así nadie arranca con el chat en blanco
// y ya avisa que con una foto alcanza.

export const WHATSAPP_NUMBER = "541161256413";

/** Mensaje armado para cotizar. `tema` agrega el servicio o la guía desde donde escribe. */
export function mensajeCotizar(tema?: string) {
  const intro = tema
    ? `Hola SNJ, vengo de la web y quiero cotizar: ${tema}.`
    : "Hola SNJ, vengo de la web y quiero cotizar una pieza 3D.";
  return [
    intro,
    "Tengo: archivo STL/3MF / foto de la pieza / solo la idea",
    "Es para:",
    "Medidas aprox.:",
    "Cantidad:",
    "Te mando la foto o el archivo acá abajo.",
  ].join("\n");
}

export function whatsappUrl(texto?: string) {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return texto ? `${base}?text=${encodeURIComponent(texto)}` : base;
}

/** Link listo con el mensaje para cotizar. */
export const WHATSAPP_COTIZAR = whatsappUrl(mensajeCotizar());
