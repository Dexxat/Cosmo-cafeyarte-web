import { Directive, ElementRef, HostListener, inject } from '@angular/core';

const COLORES = ['#F5B82E', '#EF9449', '#FFFAF5', '#F5B82E', '#FFD27A'];
const D = 'M0-50C6-8 8-6 50 0C8 6 6 8 0 50C-6 8-8 6-50 0C-8-6-6-8 0-50Z';
/** Fotos que ya destellaron en esta visita (por src, así sobrevive a los cambios de categoría). */
const yaDestellaron = new Set<string>();
let capa: HTMLDivElement | null = null;

/**
 * La primera vez que el cursor (o el dedo) pasa por una foto, salen estrellitas desde el centro
 * hacia afuera, ondulando como serpentina, y se desvanecen en 1 a 1,5 s. Una sola vez por foto.
 */
@Directive({ selector: '[appDestello]' })
export class Destello {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

  @HostListener('pointerenter')
  protected alEntrar() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const img = this.el.nativeElement.querySelector('img');
    const key = img?.getAttribute('src');
    if (!key || yaDestellaron.has(key)) return;
    yaDestellaron.add(key);
    this.destellar();
  }

  private destellar() {
    if (!capa) {
      capa = document.createElement('div');
      capa.id = 'burst';
      capa.setAttribute('aria-hidden', 'true');
      document.body.appendChild(capa);
    }
    const r = this.el.nativeElement.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = Math.hypot(r.width, r.height) * .62, n = 16;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * .35, d = R * (.75 + Math.random() * .55), sz = 8 + Math.random() * 12;
      const w = (Math.random() < .5 ? -1 : 1) * (18 + Math.random() * 22), dur = 1100 + Math.random() * 400;
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      el.setAttribute('viewBox', '-50 -50 100 100');
      el.style.width = el.style.height = sz + 'px';
      el.innerHTML = `<path fill="${COLORES[i % COLORES.length]}" d="${D}"/>`;
      capa.appendChild(el);
      const px = a + Math.PI / 2, kf: Keyframe[] = [];
      for (let k = 0; k <= 6; k++) {
        const t = k / 6, e = 1 - Math.pow(1 - t, 2.2), onda = Math.sin(t * Math.PI * 2) * w * (1 - t * .4);
        const x = cx + Math.cos(a) * d * e + Math.cos(px) * onda - sz / 2, y = cy + Math.sin(a) * d * e + Math.sin(px) * onda - sz / 2;
        kf.push({
          transform: `translate(${x}px,${y}px) rotate(${t * (w > 0 ? 220 : -220)}deg) scale(${t < .15 ? .4 + t * 4 : 1 - t * .75})`,
          opacity: t < .1 ? t * 10 : Math.max(0, 1 - Math.pow(t, 1.6)),
        });
      }
      el.animate(kf, { duration: dur, easing: 'linear', fill: 'forwards' }).onfinish = () => el.remove();
    }
  }
}
