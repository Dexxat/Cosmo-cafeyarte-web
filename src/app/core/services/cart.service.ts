import { Injectable, computed, effect, signal } from '@angular/core';
import { ItemCarrito, OpcionElegida, Producto } from '../models/menu.model';
import { precio } from '../../shared/precio.pipe';
import { waLink } from '../cosmo.config';

export interface DatosPedido {
  nombre: string;
  entrega: 'Retiro en el local' | 'Envío';
  direccion: string;
  hora: string;
  pago: 'Efectivo' | 'Transferencia';
  nota: string;
}

const KEY = 'cosmoCart';
const unit = (it: ItemCarrito) => it.precio + it.ops.reduce((a, o) => a + o[2], 0);

/** Carrito propio: se guarda en el navegador y arma el mensaje para WhatsApp. */
@Injectable({ providedIn: 'root' })
export class CartService {
  readonly items = signal<ItemCarrito[]>(this.leer());
  readonly abierto = signal(false);
  /** Producto con opciones que se está eligiendo (abre el diálogo de opciones). */
  readonly eligiendo = signal<Producto | null>(null);
  /** Sube cada vez que se agrega algo, para animar el botón flotante. */
  readonly agregado = signal(0);

  readonly cantidad = computed(() => this.items().reduce((a, i) => a + i.q, 0));
  readonly total = computed(() => this.items().reduce((a, i) => a + unit(i) * i.q, 0));

  readonly unit = unit;

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(KEY, JSON.stringify(this.items()));
      } catch {}
    });
  }

  private leer(): ItemCarrito[] {
    try {
      return JSON.parse(localStorage.getItem(KEY) || '[]');
    } catch {
      return [];
    }
  }

  agregar(p: Producto, ops: OpcionElegida[], q: number) {
    const key = p.id + '|' + ops.map((o) => o[1]).join(',');
    this.items.update((list) => {
      const ex = list.find((i) => i.key === key);
      return ex
        ? list.map((i) => (i === ex ? { ...i, q: i.q + q } : i))
        : [...list, { key, id: p.id, nombre: p.nombre, precio: p.precio, ops, q }];
    });
    this.agregado.update((n) => n + 1);
  }

  cambiar(k: number, d: number) {
    this.items.update((list) =>
      list.map((it, j) => (j === k ? { ...it, q: it.q + d } : it)).filter((it) => it.q > 0),
    );
  }

  vaciar() {
    this.items.set([]);
  }

  mensaje(d: DatosPedido): string {
    const lineas = [
      '¡Hola Cosmo! Quiero hacer este pedido:',
      '',
      ...this.items().map(
        (i) =>
          `• ${i.q} x ${i.nombre}${i.ops.length ? ' (' + i.ops.map((o) => o[1]).join(', ') + ')' : ''}: ${precio(unit(i) * i.q)}`,
      ),
      '',
      `*Total: ${precio(this.total())}*`,
      '',
      `Nombre: ${d.nombre.trim()}`,
      `Entrega: ${d.entrega}${d.entrega === 'Envío' ? ' a ' + d.direccion.trim() : ''}`,
      `Horario: ${d.hora.trim() || 'Lo antes posible'}`,
      `Pago: ${d.pago}`,
      d.nota.trim() ? `Comentarios: ${d.nota.trim()}` : '',
    ];
    return lineas.filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n');
  }

  link(d: DatosPedido) {
    return waLink(this.mensaje(d));
  }

  /** Devuelve el error a mostrar, o '' si el pedido está completo. */
  validar(d: DatosPedido): string {
    if (!this.items().length) return 'Agregá al menos un producto.';
    if (!d.nombre.trim()) return 'Escribí tu nombre.';
    if (d.entrega === 'Envío' && !d.direccion.trim()) return 'Escribí la dirección de envío.';
    return '';
  }
}
