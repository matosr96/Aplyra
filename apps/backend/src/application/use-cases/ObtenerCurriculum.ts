import { CurriculumId } from '../../domain/value-objects/CurriculumId.js';
import { CurriculumNoEncontradoError } from '../../domain/errors/CurriculumNoEncontradoError.js';
import { UsuarioId } from '../../domain/value-objects/UsuarioId.js';
import { asegurarPropietario } from '../policies/autorizar.js';
import type { CurriculumRepository } from '../ports/CurriculumRepository.js';
import type { Curriculum } from '../../domain/entities/Curriculum.js';

export class ObtenerCurriculum {
  constructor(private readonly curriculums: CurriculumRepository) {}

  async ejecutar(input: { usuarioId: string; curriculumId: string }): Promise<Curriculum> {
    return asegurarPropietario(
      await this.curriculums.buscarPorId(CurriculumId.desdeString(input.curriculumId)),
      UsuarioId.desdeString(input.usuarioId),
      () => new CurriculumNoEncontradoError(input.curriculumId),
    );
  }
}
