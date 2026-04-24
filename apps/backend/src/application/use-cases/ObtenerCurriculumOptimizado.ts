import { CurriculumNoEncontradoError } from '../../domain/errors/CurriculumNoEncontradoError.js';
import { CurriculumOptimizadoId } from '../../domain/value-objects/CurriculumOptimizadoId.js';
import { NoAutorizadoError } from '../../domain/errors/NoAutorizadoError.js';
import { UsuarioId } from '../../domain/value-objects/UsuarioId.js';
import type { CurriculumOptimizado } from '../../domain/entities/CurriculumOptimizado.js';
import type { CurriculumOptimizadoRepository } from '../ports/CurriculumOptimizadoRepository.js';

export class ObtenerCurriculumOptimizado {
  constructor(private readonly optimizados: CurriculumOptimizadoRepository) {}

  async ejecutar(input: {
    usuarioId: string;
    curriculumOptimizadoId: string;
  }): Promise<CurriculumOptimizado> {
    const cv = await this.optimizados.buscarPorId(
      CurriculumOptimizadoId.desdeString(input.curriculumOptimizadoId),
    );
    if (!cv) throw new CurriculumNoEncontradoError(input.curriculumOptimizadoId);
    if (!cv.usuarioId.equals(UsuarioId.desdeString(input.usuarioId))) {
      throw new NoAutorizadoError();
    }
    return cv;
  }
}
