export type GrupoOpcion = 'Tamaño' | 'Leche' | 'Llevar';

export interface Producto {
  id: number;
  nombre: string;
  descripcion?: string;
  precio: number;
  imagen?: string;
  opciones: GrupoOpcion[];
}

export interface Categoria {
  nombre: string;
  productos: Producto[];
}

/** Opción elegida: [grupo, opción, recargo]. */
export type OpcionElegida = [grupo: string, opcion: string, recargo: number];

export interface ItemCarrito {
  key: string;
  id: number;
  nombre: string;
  precio: number;
  ops: OpcionElegida[];
  q: number;
}

/** Grupos de opciones del menú y su recargo. */
export const GRUPOS: Record<GrupoOpcion, { n: string; req: boolean; o: [string, number][] }> = {
  Tamaño: { n: 'Tamaño', req: true, o: [['Chico', 0], ['Grande', 1000]] },
  Leche: { n: 'Leche', req: false, o: [['Entera', 0], ['Deslactosada', 0], ['Vegetal', 1000]] },
  Llevar: { n: 'Para llevar', req: false, o: [['Para tomar acá', 0], ['Vaso chico', 0], ['Vaso grande', 0]] },
};

/** Resumen corto de las opciones que se muestra en la tarjeta. */
export const RESUMEN_OPCION: Record<GrupoOpcion, string> = {
  Tamaño: 'Grande +$1.000',
  Leche: 'Leche vegetal +$1.000',
  Llevar: 'Para llevar',
};
