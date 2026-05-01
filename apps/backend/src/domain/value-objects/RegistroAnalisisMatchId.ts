import { EntityId, nuevoUuidV4, validarUuidV4 } from './EntityId.js';

const TIPO = 'RegistroAnalisisMatchId';

export class RegistroAnalisisMatchId extends EntityId<typeof TIPO> {
  private constructor(valor: string) {
    super(TIPO, valor);
  }

  static generar(): RegistroAnalisisMatchId {
    return new RegistroAnalisisMatchId(nuevoUuidV4());
  }

  static desdeString(valor: string): RegistroAnalisisMatchId {
    return new RegistroAnalisisMatchId(validarUuidV4(TIPO, valor));
  }
}
