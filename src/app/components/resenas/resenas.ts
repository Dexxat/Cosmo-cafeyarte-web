import { Component, DestroyRef, ElementRef, afterNextRender, inject, signal, viewChild } from '@angular/core';
import { COSMO } from '../../core/cosmo.config';
import { RESENAS, RESENAS_RESUMEN } from '../../data/resenas';
import { Icon } from '../../shared/icons/icons';

/** Cada cuánto pasa a la reseña siguiente. */
const ROTACION_MS = 8000;

/** Reseñas de Google: nombres y estrellas a la izquierda, el gatito en el medio y la opinión a la derecha. */
@Component({
  selector: 'app-resenas',
  imports: [Icon],
  templateUrl: './resenas.html',
})
export class Resenas {
  protected readonly resenas = RESENAS;
  protected readonly resumen = RESENAS_RESUMEN;
  protected readonly dejarResena = COSMO.googleReviews;
  protected readonly activa = signal(0);
  protected readonly texto = signal(RESENAS[0].texto);
  protected readonly fundido = signal(false);
  protected readonly videoOk = signal(false);
  protected readonly videoError = signal(false);
  protected readonly mostrarG = signal(true);
  private readonly lista = viewChild.required<ElementRef<HTMLElement>>('lista');
  private timer?: ReturnType<typeof setInterval>;
  private fade?: ReturnType<typeof setTimeout>;

  constructor() {
    afterNextRender(() => { this.ir(0); this.loop(); });
    inject(DestroyRef).onDestroy(() => { clearInterval(this.timer); clearTimeout(this.fade); });
  }

  protected estrellas(n: number) {
    return '★'.repeat(n) + '☆'.repeat(5 - n);
  }

  protected elegir(i: number) {
    this.ir(i);
    this.loop();
  }

  private ir(i: number) {
    this.activa.set(i);
    const N = this.lista().nativeElement, b = N.querySelectorAll<HTMLElement>('button')[i];
    if (b) N.scrollTo({ top: b.offsetTop - N.offsetTop - N.clientHeight / 2 + b.offsetHeight / 2 });
    this.fundido.set(true);
    clearTimeout(this.fade);
    this.fade = setTimeout(() => { this.texto.set(RESENAS[i].texto); this.fundido.set(false); }, 300);
  }

  private loop() {
    clearInterval(this.timer);
    this.timer = setInterval(() => this.ir((this.activa() + 1) % RESENAS.length), ROTACION_MS);
  }
}
