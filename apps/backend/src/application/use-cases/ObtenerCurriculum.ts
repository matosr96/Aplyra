import { CurriculumId } from '../../domain/value-objects/CurriculumId.js';
import { CurriculumNoEncontradoError } from '../../domain/errors/CurriculumNoEncontradoError.js';
import { NoAutorizadoError } from '../../domain/errors/NoAutorizadoError.js';
import { UsuarioId } from '../../domain/value-objects/UsuarioId.js';
import type { CurriculumRepository } from '../ports/CurriculumRepository.js';
import type { Curriculum } from '../../domain/entities/Curriculum.js';

export class ObtenerCurriculum {
  constructor(private readonly curriculums: CurriculumRepository) {}

  async ejecutar(input: { usuarioId: string; curriculumId: string }): Promise<Curriculum> {
    const cv = await this.curriculums.buscarPorId(CurriculumId.desdeString(input.curriculumId));
    if (!cv) throw new CurriculumNoEncontradoError(input.curriculumId);
    if (!cv.usuarioId.equals(UsuarioId.desdeString(input.usuarioId))) {
      throw new NoAutorizadoError();
    }
    return cv;
  }
}
