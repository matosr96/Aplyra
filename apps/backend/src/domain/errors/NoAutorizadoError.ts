import { DomainError } from './DomainError.js';

export class NoAutorizadoError extends DomainError {
  constructor(detalle = 'No tiene permisos para realizar esta acción.') {
    super('NO_AUTORIZADO', detalle);
  }
}
