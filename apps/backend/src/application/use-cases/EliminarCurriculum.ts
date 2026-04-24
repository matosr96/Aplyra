import { CurriculumId } from '../../domain/value-objects/CurriculumId.js';
import { CurriculumNoEncontradoError } from '../../domain/errors/CurriculumNoEncontradoError.js';
import { NoAutorizadoError } from '../../domain/errors/NoAutorizadoError.js';
import { UsuarioId } from '../../domain/value-objects/UsuarioId.js';
import type { CurriculumRepository } from '../ports/CurriculumRepository.js';

export class EliminarCurriculum {
  constructor(private readonly curriculums: CurriculumRepository) {}

  async ejecutar(input: { usuarioId: string; curriculumId: string }): Promise<void> {
    const id = CurriculumId.desdeString(input.curriculumId);
    const cv = await this.curriculums.buscarPorId(id);
    if (!cv) throw new CurriculumNoEncontradoError(input.curriculumId);
    if (!cv.usuarioId.equals(UsuarioId.desdeString(input.usuarioId))) {
      throw new NoAutorizadoError();
    }
    await this.curriculums.eliminar(id);
  }
}
