import { EntityId, nuevoUuidV4, validarUuidV4 } from './EntityId.js';

const TIPO = 'CurriculumOptimizadoId';

export class CurriculumOptimizadoId extends EntityId<typeof TIPO> {
  private constructor(valor: string) {
    super(TIPO, valor);
  }

  static generar(): CurriculumOptimizadoId {
    return new CurriculumOptimizadoId(nuevoUuidV4());
  }

  static desdeString(valor: string): CurriculumOptimizadoId {
    return new CurriculumOptimizadoId(validarUuidV4(TIPO, valor));
  }
}
