import { PasswordInvalidaError } from '../errors/PasswordInvalidaError.js';

const MIN_LONGITUD = 8;

export class Password {
  private readonly _valor: string;

  private constructor(valor: string) {
    this._valor = valor;
  }

  static crear(input: string): Password {
    if (typeof input !== 'string' || input.length < MIN_LONGITUD) {
      throw new PasswordInvalidaError(`debe tener al menos ${MIN_LONGITUD} caracteres.`);
    }
    if (!/[A-Z]/.test(input)) {
      throw new PasswordInvalidaError('debe contener al menos una mayúscula.');
    }
    if (!/\d/.test(input)) {
      throw new PasswordInvalidaError('debe contener al menos un número.');
    }
    return new Password(input);
  }

  valor(): string {
    return this._valor;
  }
}
