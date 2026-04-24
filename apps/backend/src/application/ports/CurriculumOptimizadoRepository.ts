import type { CurriculumOptimizado } from '../../domain/entities/CurriculumOptimizado.js';
import type { CurriculumOptimizadoId } from '../../domain/value-objects/CurriculumOptimizadoId.js';
import type { UsuarioId } from '../../domain/value-objects/UsuarioId.js';

export interface CurriculumOptimizadoRepository {
  guardar(cvOpt: CurriculumOptimizado): Promise<void>;
  buscarPorId(id: CurriculumOptimizadoId): Promise<CurriculumOptimizado | null>;
  listarPorUsuario(usuarioId: UsuarioId): Promise<CurriculumOptimizado[]>;
}
