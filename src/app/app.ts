import { Component } from '@angular/core';
import { COSMO } from './core/cosmo.config';
import { Hero } from './components/hero/hero';
import { Marquesina } from './components/marquesina/marquesina';
import { Nosotros } from './components/nosotros/nosotros';
import { Menu } from './components/menu/menu';
import { PedidosYa } from './components/pedidos-ya/pedidos-ya';
import { Resenas } from './components/resenas/resenas';
import { Eventos } from './components/eventos/eventos';
import { Carrito } from './components/carrito/carrito';

/** Página única de Cosmo. El orden de las secciones sigue el del Linktree: Nosotros, Menú, Arte. */
@Component({
  selector: 'app-root',
  imports: [Hero, Marquesina, Nosotros, Menu, PedidosYa, Resenas, Eventos, Carrito],
  template: `
    <app-hero />
    <app-marquesina [textos]="cosmo.marquesina" etiqueta="Cosmo en pocas palabras" />
    <app-nosotros />
    <app-menu />
    <app-marquesina [textos]="cosmo.marquesinaPedidosYa" etiqueta="También en PedidosYa" variante="pedidosya" />
    <app-pedidos-ya />
    <app-resenas />
    <app-eventos />
    <footer>Cosmo, café y arte · Bella Vista 2026</footer>
    <app-carrito />
  `,
})
export class App {
  protected readonly cosmo = COSMO;
}
