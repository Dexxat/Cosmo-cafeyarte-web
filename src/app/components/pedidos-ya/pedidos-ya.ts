import { Component } from '@angular/core';
import { COSMO } from '../../core/cosmo.config';
import { Icon } from '../../shared/icons/icons';

/** Banner rojo que lleva a la tienda de Cosmo en PedidosYa. */
@Component({
  selector: 'app-pedidos-ya',
  imports: [Icon],
  template: `
    <section class="py-sec">
      <div class="wrap mw">
        <a class="py" [href]="url" target="_blank" rel="noopener">
          <img class="py-logo" src="pedidosya-logo.svg" alt="PedidosYa">
          <span class="py-k">¿Preferís la app?</span>
          <span class="py-t">Pedinos por PedidosYa</span>
          <span class="py-s">Mismo café, mismas cookies, te lo llevan a tu casa.</span>
          <span class="py-go" aria-hidden="true"><cosmo-icon name="flecha" /></span>
        </a>
      </div>
    </section>
  `,
})
export class PedidosYa {
  protected readonly url = COSMO.pedidosYa;
}
