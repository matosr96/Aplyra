import { DomainError } from '../../domain/errors/DomainError.js';

export class FormatoNoSoportadoError extends DomainError {
  readonly mimeType: string;

  constructor(mimeType: string) {
    super('FORMATO_NO_SOPORTADO', `Formato de archivo no soportado: ${mimeType}.`);
    this.mimeType = mimeType;
  }
}
