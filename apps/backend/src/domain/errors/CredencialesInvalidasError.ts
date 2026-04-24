import { DomainError } from './DomainError.js';

export class CredencialesInvalidasError extends DomainError {
  constructor() {
    super('CREDENCIALES_INVALIDAS', 'Las credenciales no son válidas.');
  }
}
