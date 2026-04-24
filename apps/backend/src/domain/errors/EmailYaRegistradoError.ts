import { DomainError } from './DomainError.js';

export class EmailYaRegistradoError extends DomainError {
  readonly email: string;

  constructor(email: string) {
    super('EMAIL_YA_REGISTRADO', `El email ${email} ya está registrado.`);
    this.email = email;
  }
}
