/** Agenda de Arte y eventos. Para sumar un evento, agregá un objeto a la lista y su foto en public/arte/. */
export interface Evento {
  titulo: string;
  /** Cómo se nombra en el mensaje: "del Workshop…", "de Cerámica…". */
  enMensaje: string;
  etiqueta: string;
  foto: string;
  descripcion: string;
  detalles: string[];
}

export const EVENTOS: Evento[] = [
  {
    titulo: 'Workshop velas & café',
    enMensaje: 'del Workshop de velas & café',
    etiqueta: 'Viernes 11/12 · 18 hs',
    foto: 'arte/velas.webp',
    descripcion:
      'Especial Fiestas junto a Punto Deco. Una experiencia para crear, disfrutar y conectar con tu creatividad.',
    detalles: [
      'Vas a realizar una vela de soja en recipiente de vidrio, una vela de molde y bombones aromáticos',
      'Incluye materiales, PDF con toda la info, merienda y todas tus creaciones para llevarte',
      'Valor: $48.000 · reservá con el 50%',
      'Duración: 2 horas aprox. No necesitás experiencia previa',
    ],
  },
  {
    titulo: 'Cerámica + merienda',
    enMensaje: 'de Cerámica + merienda',
    etiqueta: 'Elegís el día',
    foto: 'arte/ceramica.webp',
    descripcion:
      'Elegí la pieza que más te guste, pintala a tu manera y llevátela lista a casa. Incluye todos los materiales y la merienda.',
    detalles: [
      'Bebida + acompañamiento a elección: 2 medialunas, croissant, tostado, medialuna de jamón y queso o cookie clásica',
      '$25.000 por persona · grupos de 4 o más: $23.000 c/u',
      'Duración: 2 horas aprox.',
      'Lunes a sábados de 8 a 13 y de 17 a 21 hs. Últimos turnos: 11 y 19 hs',
    ],
  },
  {
    titulo: 'Festejo civil',
    enMensaje: 'del Festejo civil',
    etiqueta: 'Elegís el día',
    foto: 'arte/civil.webp',
    descripcion:
      '¡Brindá por el sí en Cosmo! Celebrá tu civil con tus personas favoritas en un espacio lleno de encanto.',
    detalles: [
      'Brunch dulce y salado, bebidas y ambientación especial con flores y detalles personalizados',
      'Duración: 2 horas',
      'Mínimo de 8 invitados. Los novios no abonan',
      'Es una solicitud de presupuesto, sin compromiso ni pago online',
    ],
  },
];
