import { DomainError } from './DomainError.js';

export class IdInvalidoError extends DomainError {
  readonly tipoId: string;
  readonly valorRecibido: string;

  constructor(tipoId: string, valorRecibido: string) {
    super('ID_INVALIDO', `${tipoId} inválido: "${valorRecibido}" no es un UUID v4.`);
    this.tipoId = tipoId;
    this.valorRecibido = valorRecibido;
  }
}
