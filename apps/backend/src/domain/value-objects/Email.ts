import { EmailInvalidoError } from '../errors/EmailInvalidoError.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class Email {
  private readonly _valor: string;

  private constructor(valor: string) {
    this._valor = valor;
  }

  static crear(input: string): Email {
    if (typeof input !== 'string') {
      throw new EmailInvalidoError(String(input));
    }
    const normalizado = input.trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalizado)) {
      throw new EmailInvalidoError(input);
    }
    return new Email(normalizado);
  }

  valor(): string {
    return this._valor;
  }

  equals(otro: Email): boolean {
    return this._valor === otro._valor;
  }
}
