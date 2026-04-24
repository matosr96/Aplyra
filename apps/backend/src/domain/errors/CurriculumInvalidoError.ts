import { DomainError } from './DomainError.js';

export class CurriculumInvalidoError extends DomainError {
  readonly problemas: readonly string[];

  constructor(problemas: readonly string[]) {
    super('CURRICULUM_INVALIDO', `CV inválido: ${problemas.join('; ')}`);
    this.problemas = [...problemas];
  }
}
