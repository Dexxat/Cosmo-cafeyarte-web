import { Component, DestroyRef, ElementRef, afterNextRender, inject, viewChild } from '@angular/core';

/** Cantidad de fotos en public/fotos (01.webp, 02.webp…). */
const FOTOS = 15;

/**
 * Nosotros: el texto queda fijo y las fotos del local se van cruzando despacio por debajo.
 * Cuando una foto pasa detrás de una línea, esa línea cambia a blanco para leerse bien.
 */
@Component({
  selector: 'app-nosotros',
  template: `
    <section class="sec nos" id="nosotros">
      <div class="ghost" #ghost aria-hidden="true">
        @for (f of fotos; track f) { <img alt="" decoding="async" [attr.data-src]="f"> }
      </div>
      <div class="wrap">
        <div class="nos-copy">
          <h2>Nosotros</h2>
          <p>Amamos el café y el arte.</p>
          <p>Queremos compartirlo con amigos y amigas que sientan lo mismo.</p>
          <p>Elaboramos nuestros productos con pasión y dedicación.</p>
          <p>También nos gusta invitarlos a experiencias y actividades para disfrutar de nuestro tan único y querido spot.</p>
          <p>Por eso, Cosmo es más que una cafetería.</p>
          <p>Estamos en Av. Mattaldi 1111, Bella Vista.</p>
          <p>Y obvio, somos pet friendly.</p>
        </div>
        <div class="win" #win aria-roledescription="carrusel" aria-label="Fotos de Cosmo">
          <div class="win-in">
            @for (f of fotos; track f) { <img alt="" decoding="async" [attr.data-src]="f"> }
          </div>
        </div>
      </div>
    </section>
  `,
})
export class Nosotros {
  protected readonly fotos = Array.from({ length: FOTOS }, (_, i) => 'fotos/' + String(i + 1).padStart(2, '0') + '.webp');
  private readonly win = viewChild.required<ElementRef<HTMLElement>>('win');
  private readonly ghost = viewChild.required<ElementRef<HTMLElement>>('ghost');

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const fin1 = this.carrusel();
      const fin2 = this.textoSobreFoto();
      destroy.onDestroy(() => { fin1(); fin2(); });
    });
  }

  /** Cada foto se desliza despacio en una dirección al azar; la siguiente suele ir para el otro lado. */
  private carrusel() {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const A = [...this.win().nativeElement.querySelectorAll('img')];
    const G = [...this.ghost().nativeElement.querySelectorAll('img')];
    const N = A.length;
    const cargar = (i: number) => { for (const im of [A[i % N], G[i % N]]) if (!im.src) im.src = im.dataset['src']!; };
    let lastDir = 1;
    const show = (i: number) => {
      const dir = Math.random() < .75 ? -lastDir : lastDir; lastDir = dir;
      const ax = Math.random() < .65 ? 'X' : 'Y', d = (1.2 + Math.random()) * dir, s0 = 1.05 + Math.random() * .03;
      for (const im of [A[i], G[i]]) {
        im.style.transition = 'none';
        im.style.transform = `scale(${s0}) translate${ax}(${-d}%)`;
        void im.offsetWidth;
        im.style.transition = reduce ? 'opacity 2.4s ease' : 'opacity 2.4s ease, transform 13s cubic-bezier(.3,0,.7,1)';
        im.classList.add('on');
        if (!reduce) im.style.transform = `scale(${s0}) translate${ax}(${d}%)`;
      }
    };
    const hide = (i: number) => { for (const im of [A[i], G[i]]) im.classList.remove('on'); };
    const cuandoCargue = (i: number) => A[i].complete ? show(i) : A[i].addEventListener('load', () => show(i), { once: true });
    let k = 0;
    cargar(0); cargar(1); cuandoCargue(0);
    const tm = setInterval(() => { hide(k); k = (k + 1) % N; cargar(k); cargar(k + 1); cuandoCargue(k); }, 9000);
    return () => clearInterval(tm);
  }

  /** El texto queda fijo y pasa a blanco cuando la foto sube por debajo. */
  private textoSobreFoto() {
    const win = this.win().nativeElement;
    const lines = [...document.querySelectorAll<HTMLElement>('.nos-copy h2,.nos-copy p')];
    let q = false;
    const chk = () => {
      q = false;
      const b = win.getBoundingClientRect();
      let any = false;
      for (const l of lines) {
        const r = l.getBoundingClientRect(), c = (r.top + r.bottom) / 2, o = c > b.top + 6 && c < b.bottom - 6;
        l.classList.toggle('over', o); any = any || o;
      }
      win.classList.toggle('shade', any);
    };
    const onScroll = () => { if (!q) { q = true; requestAnimationFrame(chk); } };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', chk);
    chk();
    return () => { removeEventListener('scroll', onScroll); removeEventListener('resize', chk); };
  }
}
