import { DomainError } from './DomainError.js';

export class OfertaInsuficienteError extends DomainError {
  readonly palabrasRecibidas: number;
  readonly minimo: number;

  constructor(palabrasRecibidas: number, minimo: number) {
    super(
      'OFERTA_INSUFICIENTE',
      `La oferta debe tener al menos ${minimo} palabras, se recibieron ${palabrasRecibidas}.`,
    );
    this.palabrasRecibidas = palabrasRecibidas;
    this.minimo = minimo;
  }
}
