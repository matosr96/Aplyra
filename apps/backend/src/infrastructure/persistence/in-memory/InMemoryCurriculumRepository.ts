import type { CurriculumRepository } from '../../../application/ports/CurriculumRepository.js';
import type { Curriculum } from '../../../domain/entities/Curriculum.js';
import type { CurriculumId } from '../../../domain/value-objects/CurriculumId.js';
import type { UsuarioId } from '../../../domain/value-objects/UsuarioId.js';

export class InMemoryCurriculumRepository implements CurriculumRepository {
  private readonly almacen = new Map<string, Curriculum>();

  async guardar(cv: Curriculum): Promise<void> {
    this.almacen.set(cv.id.valor(), cv);
  }

  async buscarPorId(id: CurriculumId): Promise<Curriculum | null> {
    return this.almacen.get(id.valor()) ?? null;
  }

  async listarPorUsuario(usuarioId: UsuarioId): Promise<Curriculum[]> {
    return [...this.almacen.values()].filter((cv) => cv.usuarioId.equals(usuarioId));
  }

  async eliminar(id: CurriculumId): Promise<void> {
    this.almacen.delete(id.valor());
  }

  vaciar(): void {
    this.almacen.clear();
  }
}
