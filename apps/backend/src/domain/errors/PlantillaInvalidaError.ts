import { DomainError } from './DomainError.js';

export class PlantillaInvalidaError extends DomainError {
  readonly valorRecibido: string;

  constructor(valorRecibido: string) {
    super(
      'PLANTILLA_INVALIDA',
      `Plantilla "${valorRecibido}" no es válida. Usa: clasica, moderna o harvard.`,
    );
    this.valorRecibido = valorRecibido;
  }
}
