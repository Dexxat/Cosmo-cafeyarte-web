import { Component, DestroyRef, ElementRef, afterNextRender, inject, input, viewChild } from '@angular/core';

const ESTRELLA = '<svg viewBox="-50 -50 100 100"><path fill="currentColor" d="M0-50C6-8 8-6 50 0C8 6 6 8 0 50C-6 8-8 6-50 0C-8-6-6-8 0-50Z"/></svg>';
/** Velocidad en px por segundo: tranquila, acompaña el ritmo de la página. */
const VELOCIDAD = 38;

/** Cinta de texto que corre sin fin. Repite el texto lo necesario para cubrir el ancho de la pantalla. */
@Component({
  selector: 'app-marquesina',
  template: `
    <section class="marq" [class.marq2]="variante() === 'pedidosya'" [attr.aria-label]="etiqueta()">
      <p class="sr">{{ textos().join('. ') }}</p>
      <div class="mq-track" #pista aria-hidden="true"></div>
    </section>
  `,
})
export class Marquesina {
  readonly textos = input.required<readonly string[]>();
  readonly etiqueta = input('');
  readonly variante = input<'info' | 'pedidosya'>('info');
  private readonly pista = viewChild.required<ElementRef<HTMLElement>>('pista');

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const armar = () => this.armar();
      armar();
      document.fonts?.ready.then(armar);
      let ancho = innerWidth;
      const onResize = () => { if (Math.abs(innerWidth - ancho) > 40) { ancho = innerWidth; armar(); } };
      addEventListener('resize', onResize);
      destroy.onDestroy(() => removeEventListener('resize', onResize));
    });
  }

  private armar() {
    const el = this.pista().nativeElement;
    const uno = this.textos().map(t => {
      const sp = document.createElement('span');
      sp.textContent = t;
      sp.insertAdjacentHTML('beforeend', ESTRELLA);
      return sp.outerHTML;
    }).join('');
    el.innerHTML = uno;
    let reps = 1;
    while (el.scrollWidth < innerWidth * 1.2 && reps < 12) { el.insertAdjacentHTML('beforeend', uno); reps++; }
    el.insertAdjacentHTML('beforeend', el.innerHTML);
    el.style.setProperty('--mqdur', (el.scrollWidth / 2 / VELOCIDAD).toFixed(1) + 's');
  }
}
