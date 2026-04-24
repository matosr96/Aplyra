import { DomainError } from './DomainError.js';

export class CurriculumNoEncontradoError extends DomainError {
  readonly curriculumId: string;

  constructor(curriculumId: string) {
    super('CURRICULUM_NO_ENCONTRADO', `Currículum con id ${curriculumId} no existe.`);
    this.curriculumId = curriculumId;
  }
}
