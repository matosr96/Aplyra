import { DomainError } from './DomainError.js';

export class GeneracionOptimizadaFallidaError extends DomainError {
  constructor() {
    super(
      'GENERACION_OPTIMIZADA_FALLIDA',
      'No pudimos generar tu CV optimizado en este momento. Vuelve a intentarlo en unos segundos.',
    );
  }
}
