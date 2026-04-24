import { CurriculumId } from '../../domain/value-objects/CurriculumId.js';
import { CurriculumNoEncontradoError } from '../../domain/errors/CurriculumNoEncontradoError.js';
import { UsuarioId } from '../../domain/value-objects/UsuarioId.js';
import { asegurarPropietario } from '../policies/autorizar.js';
import type { CurriculumRepository } from '../ports/CurriculumRepository.js';

export class EliminarCurriculum {
  constructor(private readonly curriculums: CurriculumRepository) {}

  async ejecutar(input: { usuarioId: string; curriculumId: string }): Promise<void> {
    const id = CurriculumId.desdeString(input.curriculumId);
    const cv = asegurarPropietario(
      await this.curriculums.buscarPorId(id),
      UsuarioId.desdeString(input.usuarioId),
      () => new CurriculumNoEncontradoError(input.curriculumId),
    );
    await this.curriculums.eliminar(cv.id);
  }
}
