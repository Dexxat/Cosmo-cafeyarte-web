import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { MenuService } from '../../core/services/menu.service';
import { CartService } from '../../core/services/cart.service';
import { Producto, RESUMEN_OPCION } from '../../core/models/menu.model';
import { PrecioPipe } from '../../shared/precio.pipe';
import { Icon } from '../../shared/icons/icons';
import { Destello } from '../../shared/destello/destello.directive';

/** Menú por categorías. Los productos con foto van en tarjetas; los que no tienen, en lista. */
@Component({
  selector: 'app-menu',
  imports: [PrecioPipe, Icon, Destello],
  templateUrl: './menu.html',
})
export class Menu {
  protected readonly menu = inject(MenuService);
  protected readonly cart = inject(CartService);
  protected readonly sel = signal('Todo');
  protected readonly nombresCategorias = computed(() => ['Todo', ...this.menu.categorias().map(c => c.nombre)]);
  protected readonly visibles = computed(() => {
    const s = this.sel();
    return this.menu.categorias()
      .filter(c => s === 'Todo' || c.nombre === s)
      .map(c => ({ nombre: c.nombre, conFoto: c.productos.filter(p => p.imagen), sinFoto: c.productos.filter(p => !p.imagen) }));
  });
  private readonly cats = viewChild.required<ElementRef<HTMLElement>>('cats');

  protected resumen(p: Producto) {
    return p.opciones.map(k => RESUMEN_OPCION[k]).filter(Boolean).join(' · ');
  }

  protected elegirCategoria(nombre: string) {
    this.sel.set(nombre);
    const m = document.getElementById('menu');
    if (m && m.getBoundingClientRect().top < 0) this.cats().nativeElement.scrollIntoView({ block: 'start' });
  }

  /** Sin opciones se agrega directo; con opciones abre el diálogo para elegir. */
  protected agregar(p: Producto) {
    if (p.opciones.length) this.cart.eligiendo.set(p);
    else this.cart.agregar(p, [], 1);
  }

  protected sinFoto(ev: Event) {
    (ev.target as HTMLElement).remove();
  }
}
