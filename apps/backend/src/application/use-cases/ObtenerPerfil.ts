import { UsuarioId } from '../../domain/value-objects/UsuarioId.js';
import type { Curriculum } from '../../domain/entities/Curriculum.js';
import type { CurriculumRepository } from '../ports/CurriculumRepository.js';

export class ObtenerPerfil {
  constructor(private readonly curriculums: CurriculumRepository) {}

  async ejecutar(input: { usuarioId: string }): Promise<Curriculum | null> {
    const lista = await this.curriculums.listarPorUsuario(UsuarioId.desdeString(input.usuarioId));
    return lista[0] ?? null;
  }
}
