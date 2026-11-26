import { Component, DestroyRef, afterNextRender, inject } from '@angular/core';
import { COSMO } from '../../core/cosmo.config';
import { Icon } from '../../shared/icons/icons';
import { IntroEngine } from './intro-engine';

/**
 * Header + intro animada. El video de la leche cayendo en la taza avanza con el scroll;
 * de la taza salen el logo, el título, los links y las estrellas. Al terminar, la intro queda fija
 * y el logo viaja al header cuando se baja.
 */
@Component({
  selector: 'app-hero',
  imports: [Icon],
  templateUrl: './hero.html',
})
export class Hero {
  protected readonly cosmo = COSMO;
  protected readonly whatsapp = `https://wa.me/${COSMO.whatsapp}`;
  private engine?: IntroEngine;

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      this.engine = new IntroEngine(document);
      destroy.onDestroy(() => this.engine?.destroy());
    });
  }

  /** Tocar un link del header durante la intro la completa y lleva a la sección. */
  protected completarIntro() {
    this.engine?.finish();
  }
}
