import { EntityId } from './EntityId.js';

export class CurriculumId extends EntityId<'CurriculumId'> {
  private constructor(valor: string) {
    super('CurriculumId', valor);
  }

  static generar(): CurriculumId {
    return new CurriculumId(EntityId['nuevoValor']());
  }

  static desdeString(valor: string): CurriculumId {
    return new CurriculumId(EntityId['validar']('CurriculumId', valor));
  }
}
