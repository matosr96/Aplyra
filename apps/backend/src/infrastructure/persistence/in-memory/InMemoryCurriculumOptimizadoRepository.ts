import type { CurriculumOptimizadoRepository } from '../../../application/ports/CurriculumOptimizadoRepository.js';
import type { CurriculumOptimizado } from '../../../domain/entities/CurriculumOptimizado.js';
import type { CurriculumOptimizadoId } from '../../../domain/value-objects/CurriculumOptimizadoId.js';
import type { UsuarioId } from '../../../domain/value-objects/UsuarioId.js';

export class InMemoryCurriculumOptimizadoRepository implements CurriculumOptimizadoRepository {
  private readonly almacen = new Map<string, CurriculumOptimizado>();

  async guardar(cvOpt: CurriculumOptimizado): Promise<void> {
    this.almacen.set(cvOpt.id.valor(), cvOpt);
  }

  async buscarPorId(id: CurriculumOptimizadoId): Promise<CurriculumOptimizado | null> {
    return this.almacen.get(id.valor()) ?? null;
  }

  async listarPorUsuario(usuarioId: UsuarioId): Promise<CurriculumOptimizado[]> {
    return [...this.almacen.values()]
      .filter((cv) => cv.usuarioId.equals(usuarioId))
      .sort((a, b) => b.fechaGeneracion.getTime() - a.fechaGeneracion.getTime());
  }

  vaciar(): void {
    this.almacen.clear();
  }
}
