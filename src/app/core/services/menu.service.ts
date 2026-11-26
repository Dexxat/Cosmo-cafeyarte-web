import { Injectable, signal } from '@angular/core';
import { Categoria, Producto } from '../models/menu.model';

/** Carga la carta desde public/menu.json (precios, fotos y descripciones se editan ahí). */
@Injectable({ providedIn: 'root' })
export class MenuService {
  readonly categorias = signal<Categoria[]>([]);
  readonly error = signal(false);

  constructor() {
    fetch('menu.json')
      .then((r) => r.json())
      .then((j: { categorias: Categoria[] }) => {
        let id = 0;
        for (const c of j.categorias) for (const p of c.productos) p.id = ++id;
        this.categorias.set(j.categorias);
      })
      .catch(() => this.error.set(true));
  }

  porId(id: number): Producto | undefined {
    for (const c of this.categorias()) for (const p of c.productos) if (p.id === id) return p;
    return undefined;
  }
}
