import { DomainError } from './DomainError.js';

export class PasswordInvalidaError extends DomainError {
  readonly razon: string;

  constructor(razon: string) {
    super('PASSWORD_INVALIDA', `Contraseña inválida: ${razon}`);
    this.razon = razon;
  }
}
