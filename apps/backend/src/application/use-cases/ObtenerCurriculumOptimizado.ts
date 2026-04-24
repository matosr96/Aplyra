import { CurriculumNoEncontradoError } from '../../domain/errors/CurriculumNoEncontradoError.js';
import { CurriculumOptimizadoId } from '../../domain/value-objects/CurriculumOptimizadoId.js';
import { UsuarioId } from '../../domain/value-objects/UsuarioId.js';
import { asegurarPropietario } from '../policies/autorizar.js';
import type { CurriculumOptimizado } from '../../domain/entities/CurriculumOptimizado.js';
import type { CurriculumOptimizadoRepository } from '../ports/CurriculumOptimizadoRepository.js';

export class ObtenerCurriculumOptimizado {
  constructor(private readonly optimizados: CurriculumOptimizadoRepository) {}

  async ejecutar(input: {
    usuarioId: string;
    curriculumOptimizadoId: string;
  }): Promise<CurriculumOptimizado> {
    return asegurarPropietario(
      await this.optimizados.buscarPorId(
        CurriculumOptimizadoId.desdeString(input.curriculumOptimizadoId),
      ),
      UsuarioId.desdeString(input.usuarioId),
      () => new CurriculumNoEncontradoError(input.curriculumOptimizadoId),
    );
  }
}
