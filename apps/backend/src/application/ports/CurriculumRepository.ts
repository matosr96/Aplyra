import type { Curriculum } from '../../domain/entities/Curriculum.js';
import type { CurriculumId } from '../../domain/value-objects/CurriculumId.js';
import type { UsuarioId } from '../../domain/value-objects/UsuarioId.js';

export interface CurriculumRepository {
  guardar(cv: Curriculum): Promise<void>;
  buscarPorId(id: CurriculumId): Promise<Curriculum | null>;
  listarPorUsuario(usuarioId: UsuarioId): Promise<Curriculum[]>;
  eliminar(id: CurriculumId): Promise<void>;
}
