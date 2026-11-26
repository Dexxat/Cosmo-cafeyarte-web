/** Datos de contacto y textos fijos de Cosmo. Cambiar acá impacta en todo el sitio. */
export const COSMO = {
  /** WhatsApp del local en formato internacional, sin + ni espacios. */
  whatsapp: '5491160524904',
  instagram: 'https://www.instagram.com/cosmo.cafeyarte/',
  youtube: 'https://www.youtube.com/@Cosmocafeyarte/videos',
  pedidosYa:
    'https://www.pedidosya.com.ar/restaurantes/san-miguel/cosmo-cafe--arte-7bafc774-464a-4f16-8143-bbd6eec0827e-menu',
  googleReviews:
    'https://www.google.com/search?q=Cosmo+caf%C3%A9+y+arte#lrd=0x95bcbde9f45f9881:0x871d30d76b8b0dc6,3,,,,',
  marquesina: [
    'COSMO • Más que una cafetería en Bella Vista',
    'Av. Mattaldi 1111, Bella Vista',
    'Lunes a viernes 8 a 13 hs y 17 a 21 hs // Sábados 9 a 13 hs y 17 a 21 hs',
    'Pet friendly',
  ],
  marquesinaPedidosYa: ['¡También podés pedirnos por PedidosYa!'],
} as const;

/** Link de WhatsApp con un mensaje ya escrito. */
export const waLink = (texto: string) =>
  `https://wa.me/${COSMO.whatsapp}?text=${encodeURIComponent(texto)}`;
