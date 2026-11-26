import { Component, DestroyRef, ElementRef, computed, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { CartService, DatosPedido } from '../../core/services/cart.service';
import { GRUPOS, GrupoOpcion, ItemCarrito, OpcionElegida } from '../../core/models/menu.model';
import { PrecioPipe } from '../../shared/precio.pipe';

/**
 * Botón flotante "Mi pedido", diálogo de opciones (tamaño, leche, para llevar)
 * y el carrito con el formulario que arma el mensaje de WhatsApp.
 */
@Component({
  selector: 'app-carrito',
  imports: [PrecioPipe],
  templateUrl: './carrito.html',
  host: { '(document:keydown.escape)': 'cerrarTodo()' },
})
export class Carrito {
  protected readonly cart = inject(CartService);
  protected readonly grupos = GRUPOS;

  // diálogo de opciones
  protected readonly cantidad = signal(1);
  protected readonly elegidas = signal<Partial<Record<GrupoOpcion, number>>>({});

  // formulario del pedido
  protected readonly datos = signal<DatosPedido>({ nombre: '', entrega: 'Retiro en el local', direccion: '', hora: '', pago: 'Efectivo', nota: '' });
  protected readonly error = signal('');
  protected readonly link = computed(() => this.cart.link(this.datos()));

  private readonly fab = viewChild<ElementRef<HTMLElement>>('fab');
  private readonly optOv = viewChild<ElementRef<HTMLElement>>('optOv');
  private readonly cartOv = viewChild<ElementRef<HTMLElement>>('cartOv');
  private ultimoFoco: HTMLElement | null = null;

  constructor() {
    // bloquear el scroll de fondo y mover el foco al abrir un diálogo
    effect(() => {
      const abierto = !!this.cart.eligiendo() || this.cart.abierto();
      document.body.style.overflow = abierto ? 'hidden' : '';
      untracked(() => {
        if (abierto) {
          this.ultimoFoco ??= document.activeElement as HTMLElement;
          setTimeout(() => {
            const ov = (this.cart.eligiendo() ? this.optOv() : this.cartOv())?.nativeElement;
            (ov?.querySelector<HTMLElement>('input,button.go') ?? ov)?.focus();
          });
        } else if (this.ultimoFoco) {
          this.ultimoFoco.focus?.();
          this.ultimoFoco = null;
        }
      });
    });
    // reiniciar el diálogo de opciones con cada producto
    effect(() => {
      if (this.cart.eligiendo()) untracked(() => { this.cantidad.set(1); this.elegidas.set({}); });
    });
    // pequeño "latido" del botón flotante cada vez que se agrega algo
    let primero = true;
    effect(() => {
      this.cart.agregado();
      if (primero) { primero = false; return; }
      untracked(() => this.fab()?.nativeElement.animate?.(
        [{ transform: 'translateX(-50%) scale(1)' }, { transform: 'translateX(-50%) scale(1.08)' }, { transform: 'translateX(-50%) scale(1)' }],
        { duration: 350 },
      ));
    });
    inject(DestroyRef).onDestroy(() => (document.body.style.overflow = ''));
  }

  protected set<K extends keyof DatosPedido>(k: K, v: DatosPedido[K]) {
    this.datos.update(d => ({ ...d, [k]: v }));
  }

  protected valor(ev: Event) {
    return (ev.target as HTMLInputElement).value;
  }

  protected elegir(g: GrupoOpcion, i: number) {
    this.elegidas.update(e => ({ ...e, [g]: i }));
  }

  protected cambiarCantidad(d: number) {
    this.cantidad.update(q => Math.min(20, Math.max(1, q + d)));
  }

  /** Agrega el producto con las opciones elegidas. Las opciones por defecto no se listan, salvo el tamaño. */
  protected agregarElegido() {
    const p = this.cart.eligiendo();
    if (!p) return;
    const ops: OpcionElegida[] = p.opciones
      .map(k => { const g = GRUPOS[k], i = this.elegidas()[k] ?? 0, o = g.o[i]; return { g: g.n, o: o[0], r: o[1], i }; })
      .filter(o => !(o.i === 0 && o.g !== 'Tamaño'))
      .map(o => [o.g, o.o, o.r]);
    this.cart.agregar(p, ops, this.cantidad());
    this.cart.eligiendo.set(null);
  }

  protected enviar(ev: Event) {
    const er = this.cart.validar(this.datos());
    this.error.set(er);
    if (er) ev.preventDefault();
  }

  protected clickFondo(ev: MouseEvent, cual: 'opt' | 'cart') {
    const t = ev.target as HTMLElement;
    if (t === ev.currentTarget || t.closest('[data-close]')) {
      if (cual === 'opt') this.cart.eligiendo.set(null);
      else this.cart.abierto.set(false);
    }
  }

  protected opsTexto(i: ItemCarrito) {
    return i.ops.map(o => o[1]).join(', ');
  }

  protected cerrarTodo() {
    this.cart.eligiendo.set(null);
    this.cart.abierto.set(false);
  }
}
