import { EntityId } from './EntityId.js';

export class CurriculumOptimizadoId extends EntityId<'CurriculumOptimizadoId'> {
  private constructor(valor: string) {
    super('CurriculumOptimizadoId', valor);
  }

  static generar(): CurriculumOptimizadoId {
    return new CurriculumOptimizadoId(EntityId['nuevoValor']());
  }

  static desdeString(valor: string): CurriculumOptimizadoId {
    return new CurriculumOptimizadoId(EntityId['validar']('CurriculumOptimizadoId', valor));
  }
}
