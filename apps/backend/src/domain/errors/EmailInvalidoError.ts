import { DomainError } from './DomainError.js';

export class EmailInvalidoError extends DomainError {
  readonly emailRecibido: string;

  constructor(emailRecibido: string) {
    super('EMAIL_INVALIDO', `El email "${emailRecibido}" no tiene un formato válido.`);
    this.emailRecibido = emailRecibido;
  }
}
