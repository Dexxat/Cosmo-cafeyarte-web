import { Component } from '@angular/core';
import { EVENTOS, Evento } from '../../data/eventos';
import { waLink } from '../../core/cosmo.config';
import { Icon } from '../../shared/icons/icons';
import { Destello } from '../../shared/destello/destello.directive';

/** Arte y eventos: cada evento en su tarjeta, con la consulta lista para mandar por WhatsApp. */
@Component({
  selector: 'app-eventos',
  imports: [Icon, Destello],
  templateUrl: './eventos.html',
})
export class Eventos {
  protected readonly eventos = EVENTOS;

  protected consulta(e: Evento) {
    return waLink(`¡Hola! Quiero consultar por las fechas, horarios y valores ${e.enMensaje}.`);
  }
}
