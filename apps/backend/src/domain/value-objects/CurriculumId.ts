import { EntityId, nuevoUuidV4, validarUuidV4 } from './EntityId.js';

const TIPO = 'CurriculumId';

export class CurriculumId extends EntityId<typeof TIPO> {
  private constructor(valor: string) {
    super(TIPO, valor);
  }

  static generar(): CurriculumId {
    return new CurriculumId(nuevoUuidV4());
  }

  static desdeString(valor: string): CurriculumId {
    return new CurriculumId(validarUuidV4(TIPO, valor));
  }
}
