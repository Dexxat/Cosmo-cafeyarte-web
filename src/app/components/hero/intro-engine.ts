/**
 * Motor de la intro: sincroniza el video con el scroll y anima los elementos que "nacen" de la taza.
 * Es código imperativo a propósito (requestAnimationFrame + estilos inline) para que vaya a 60 fps.
 */

type Pt = [number, number];
interface Born { el: HTMLElement; t0: number; t1: number; cup: number[] | null; side: number; cx: number; cy: number; w: number }
interface Star { el: SVGSVGElement; x: number; y: number; t0: number; t1: number; side: number; size: number; hide?: boolean }

const DUR = 10;
/** Segundos de video por segundo real: tope de velocidad de la intro. */
const MAXV = 1.6;
/** Posición de la taza en el video (segundos, x, y normalizados sobre 1280x720). */
const CUP: [number, number, number][] = [[0, .53, .47], [3, .5, .55], [4.5, .51, .56], [5, .52, .67], [5.5, .49, .73], [6, .48, .78], [7, .5, .8], [10, .51, .79]];
/** Estrellas que salen del remolino y quedan flotando: [x, y, segundo en que salen, color]. */
const SP: [number, number, number, string][] = [[0, 0, 4.2, '#F5B82E'], [0, 0, 4.4, '#EF9449'], [0, 0, 4.7, '#FFFAF5'], [0, 0, 4.9, '#F5B82E'], [0, 0, 5.1, '#A465A5'], [0, 0, 5.3, '#F5B82E'], [0, 0, 5.6, '#FFFAF5'], [0, 0, 5.8, '#EF9449']];

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x: number) => { x = clamp(x); return 1 - (1 - x) ** 3; };

function cupAt(t: number): Pt {
  for (let i = 1; i < CUP.length; i++) {
    const [a, ax, ay] = CUP[i - 1], [b, bx, by] = CUP[i];
    if (t <= b) { const k = (t - a) / (b - a); return [ax + (bx - ax) * k, ay + (by - ay) * k]; }
  }
  const l = CUP[CUP.length - 1];
  return [l[1], l[2]];
}

export class IntroEngine {
  private readonly $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
  private vid = this.$<HTMLVideoElement>('vid');
  private poster = this.$<HTMLImageElement>('poster');
  private track = this.$('track');
  private hero = this.$('hero');
  private dim = this.$('dim');
  private scrim = this.$('scrim');
  private hint = this.$('hint');
  private load = this.$('load');
  private head = this.$('head');
  private big = this.$('big');
  private spot = this.$('spot');
  private slot = this.$('slot');

  private reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private mobile = matchMedia('(max-width: 860px)').matches || matchMedia('(hover: none) and (pointer: coarse)').matches;

  private A = { x: 0, y: 0, w: 1 };
  private B = { x: 0, y: 0, w: 1 };
  private born: Born[];
  private stars: Star[];
  private target = 0;
  private cur = 0;
  private ready = false;
  private done = false;
  private last = 0;
  private raf = 0;
  private alive = true;
  private ac = new AbortController();

  constructor(private doc: Document) {
    this.born = [...doc.querySelectorAll<HTMLElement>('.born')].map((el, i) => {
      const [t0, t1] = el.dataset['t']!.split(' ').map(Number);
      const cup = el.dataset['cup'] ? el.dataset['cup'].split(' ').map(Number) : null;
      return { el, t0, t1, cup, side: i % 2 ? 1 : -1, cx: 0, cy: 0, w: 1 };
    });
    this.stars = SP.map(([x, y, t0, c], i) => {
      const s = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
      s.setAttribute('viewBox', '-50 -50 100 100');
      s.setAttribute('class', 'star');
      s.setAttribute('aria-hidden', 'true');
      s.innerHTML = `<path fill="${c}" d="M0-50C6-8 8-6 50 0C8 6 6 8 0 50C-6 8-8 6-50 0C-8-6-6-8 0-50Z"/>`;
      this.hero.insertBefore(s, this.hero.querySelector('.ui'));
      return { el: s, x, y, t0, t1: t0 + 1.3, side: i % 2 ? 1 : -1, size: 18 + (i * 7) % 18 };
    });

    const sig = { signal: this.ac.signal };
    addEventListener('resize', () => this.measure(), sig);
    doc.fonts?.ready.then(() => this.alive && this.measure());
    history.scrollRestoration = 'manual';
    scrollTo(0, 0);
    this.measure();

    if (this.reduce) this.startReduced();
    else this.startVideo();
  }

  destroy() {
    this.alive = false;
    cancelAnimationFrame(this.raf);
    this.ac.abort();
  }

  /** Pasa de coordenadas del video a pantalla, con object-fit:cover. */
  private toScreen([x, y]: Pt): Pt {
    const W = this.hero.clientWidth, H = this.hero.clientHeight, s = Math.max(W / 1280, H / 720), vw = 1280 * s, vh = 720 * s;
    return [(W - vw) / 2 + x * vw, (H - vh) / 2 + y * vh];
  }

  /** Ubica las estrellas al azar (semilla fija) pero lejos del logo, el texto, el header y la taza. */
  private scatter() {
    const hr = this.hero.getBoundingClientRect(), W = this.hero.clientWidth, H = this.hero.clientHeight, pad = 36;
    const box = (e: Element): number[] => { const r = e.getBoundingClientRect(); return [r.left - hr.left - pad, r.top - hr.top - pad, r.right - hr.left + pad, r.bottom - hr.top + pad]; };
    const [cx, cy] = this.toScreen(cupAt(DUR)), cupR = Math.min(W, H) * .16;
    const no = [box(this.spot), box(this.doc.querySelector('.copy')!), [0, 0, W, this.head.offsetHeight + 20], [cx - cupR, cy - cupR, cx + cupR, cy + cupR]];
    let seed = 7;
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const put: Pt[] = [];
    for (const s of this.stars) {
      let x = 0, y = 0, ok = false;
      for (let k = 0; k < 400 && !ok; k++) {
        x = 16 + rnd() * (W - 32); y = 16 + rnd() * (H - 32);
        ok = !no.some(([a, b, c, d]) => x + s.size / 2 > a && x - s.size / 2 < c && y + s.size / 2 > b && y - s.size / 2 < d)
          && put.every(([px, py]) => Math.hypot(px - x, py - y) > Math.min(W, H) * .14);
      }
      s.hide = !ok; put.push([x, y]); s.x = x / W; s.y = y / H;
    }
  }

  private measure() {
    const sr = this.spot.getBoundingClientRect(), hr = this.hero.getBoundingClientRect(), br = this.slot.getBoundingClientRect();
    this.A = { x: sr.left - hr.left, y: sr.top - hr.top, w: sr.width };
    this.B = { x: br.left + br.width / 2, y: br.top + br.height / 2, w: br.width };
    this.scatter();
    const big = this.big.style;
    big.left = this.A.x + 'px'; big.top = this.A.y + 'px'; big.width = big.height = this.A.w + 'px';
    for (const b of this.born) {
      b.el.style.transform = 'none';
      const r = b.el.getBoundingClientRect(), h = this.hero.getBoundingClientRect();
      b.cx = r.left - h.left + r.width / 2; b.cy = r.top - h.top + r.height / 2; b.w = r.width || 1;
    }
    if (this.done || this.reduce) this.render(DUR);
  }

  private cupScale(w: number) {
    const W = this.hero.clientWidth, H = this.hero.clientHeight, s = Math.max(W / 1280, H / 720);
    return .14 * 1280 * s / w;
  }

  private place(el: HTMLElement | SVGSVGElement, rx: number, ry: number, t: number, t0: number, t1: number, side: number, s0 = .04, spin = 120) {
    const e = ease((t - t0) / (t1 - t0)), [cx, cy] = this.toScreen(cupAt(Math.min(t, t1)));
    const dx = cx - rx, dy = cy - ry, len = Math.hypot(dx, dy) || 1, arc = Math.sin(Math.PI * e) * .35 * side;
    const ox = dx * (1 - e) + (-dy / len) * len * arc, oy = dy * (1 - e) + (dx / len) * len * arc;
    el.style.opacity = String(e <= 0 ? 0 : clamp(e * 1.8));
    el.style.pointerEvents = e >= .999 ? 'auto' : 'none';
    el.style.transform = `translate(${ox.toFixed(1)}px,${oy.toFixed(1)}px) rotate(${((1 - e) * spin * side).toFixed(1)}deg) scale(${(s0 + (1 - s0) * e).toFixed(3)})`;
  }

  private render(t: number) {
    for (const b of this.born) {
      if (b.cup && t < b.t0) {
        const k = ease((t - b.cup[0]) / (b.cup[1] - b.cup[0])), [cx, cy] = this.toScreen(cupAt(t)), sc = this.cupScale(b.w);
        b.el.style.opacity = String(k); b.el.style.pointerEvents = 'none';
        b.el.style.transform = `translate(${(cx - b.cx).toFixed(1)}px,${(cy - b.cy).toFixed(1)}px) rotate(${((1 - k) * -200).toFixed(1)}deg) scale(${(sc * (.3 + .7 * k)).toFixed(3)})`;
        continue;
      }
      this.place(b.el, b.cx, b.cy, t, b.t0, b.t1, b.side, b.cup ? this.cupScale(b.w) : .04, b.cup ? 0 : 120);
    }
    const W = this.hero.clientWidth, H = this.hero.clientHeight;
    for (const s of this.stars) {
      s.el.style.width = s.el.style.height = s.size + 'px';
      s.el.style.left = (s.x * W - s.size / 2) + 'px'; s.el.style.top = (s.y * H - s.size / 2) + 'px';
      this.place(s.el, s.x * W, s.y * H, t, s.t0, s.t1, s.side);
      if (s.hide) s.el.style.opacity = '0';
    }
    if (this.done) {
      // al salir del hero el logo se achica y viaja al header
      const { A, B } = this;
      const q = ease(scrollY / Math.max(1, this.hero.offsetHeight - this.head.offsetHeight)), ax = A.x + A.w / 2;
      const fy = A.y + A.w / 2 - scrollY, x = ax + (B.x - ax) * q, y = fy + (B.y - fy) * q, sc = 1 + (B.w / A.w - 1) * q;
      this.big.style.opacity = '1'; this.big.style.pointerEvents = 'auto';
      this.big.style.transform = `translate(${(x - ax).toFixed(1)}px,${(y - (A.y + A.w / 2)).toFixed(1)}px) scale(${sc.toFixed(3)})`;
      this.head.classList.toggle('solid', scrollY >= this.hero.offsetHeight - this.head.offsetHeight - 1);
    } else this.head.classList.remove('solid');
    this.scrim.style.opacity = String(clamp((t - 5) / 2));
    this.dim.style.opacity = String(clamp((t - 4.8) / 2.2));
    this.hint.style.opacity = String(t < 1.5 ? 1 : clamp(1 - (t - 1.5) / 1));
  }

  /** La intro corre una vez por carga: al llegar al plano final queda fija. */
  finish() {
    if (this.done) return;
    this.done = true; this.cur = DUR;
    const old = this.track.offsetHeight, y = scrollY;
    this.track.classList.add('auto');
    scrollTo(0, Math.max(0, y - (old - this.track.offsetHeight)));
    this.hero.classList.add('done');
    this.vid.pause();
    this.measure();
    this.hint.style.display = 'none';
  }

  private progress() {
    const max = this.track.offsetHeight - innerHeight;
    return max > 0 ? clamp(scrollY / max) : 1;
  }

  private tick = (now: number) => {
    if (!this.alive) return;
    const dt = this.last ? Math.min(.1, (now - this.last) / 1000) : 0;
    this.last = now;
    if (this.done) this.cur = DUR;
    else {
      this.target = this.progress() * DUR;
      let step = (this.target - this.cur) * .18;
      const lim = MAXV * dt;
      step = Math.max(-lim * 2, Math.min(lim, step));
      this.cur += step;
      if (Math.abs(this.target - this.cur) < .004) this.cur = this.target;
      // si scrollean más rápido que el video, el scroll espera al video
      const max = this.track.offsetHeight - innerHeight, allow = (this.cur / DUR) * max + innerHeight * .12;
      if (scrollY > allow + 2) scrollTo(0, allow);
      if (this.ready && !this.vid.seeking && Math.abs(this.vid.currentTime - this.cur) > .02) this.vid.currentTime = Math.min(this.cur, DUR - .05);
    }
    if (!this.done && this.ready && this.cur >= DUR - .08) this.finish();
    this.render(this.cur);
    this.raf = requestAnimationFrame(this.tick);
  };

  /** Sin animaciones (preferencia del sistema): se muestra directo el plano final. */
  private startReduced() {
    this.poster.src = 'last.webp';
    this.cur = DUR;
    this.track.classList.add('auto');
    this.hint.style.display = 'none';
    this.hero.classList.add('done');
    this.done = true;
    this.render(DUR);
    for (const b of this.born) { b.el.style.opacity = '1'; b.el.style.transform = 'none'; b.el.style.pointerEvents = 'auto'; }
    addEventListener('scroll', () => this.render(DUR), { passive: true, signal: this.ac.signal });
  }

  /** Descarga el video mostrando el progreso y arranca el loop. */
  private startVideo() {
    fetch(this.mobile ? 'hero-m.mp4' : 'hero.mp4')
      .then(r => {
        const total = +(r.headers.get('content-length') || 0);
        if (!r.body || !total) return r.blob();
        const rd = r.body.getReader(), parts: BlobPart[] = [];
        let got = 0;
        const pump = (): Promise<Blob> => rd.read().then(({ done, value }) => {
          if (done) return new Blob(parts, { type: 'video/mp4' });
          parts.push(value); got += value.length;
          this.load.style.width = (got / total * 100) + '%';
          return pump();
        });
        return pump();
      })
      .then(b => {
        if (!this.alive) return;
        this.vid.src = URL.createObjectURL(b);
        this.vid.addEventListener('loadeddata', () => {
          this.ready = true;
          this.load.style.opacity = '0';
          this.vid.currentTime = Math.max(this.cur, .01);
          requestAnimationFrame(() => (this.poster.style.opacity = '0'));
        }, { once: true });
      })
      .catch(() => { this.poster.src = 'last.webp'; this.cur = DUR; });
    // iOS: el primer toque "despierta" el video
    addEventListener('touchstart', () => {
      if (this.ready) this.vid.play().then(() => this.vid.pause()).catch(() => {});
    }, { once: true, passive: true, signal: this.ac.signal });
    this.raf = requestAnimationFrame(this.tick);
  }
}
