import { DomainError } from './DomainError.js';

export class MatchScoreInvalidoError extends DomainError {
  readonly valorRecibido: number;

  constructor(valorRecibido: number) {
    super(
      'MATCH_SCORE_INVALIDO',
      `El score debe estar entre 0 y 100, se recibió ${valorRecibido}.`,
    );
    this.valorRecibido = valorRecibido;
  }
}
