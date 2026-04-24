import { EntityId, nuevoUuidV4, validarUuidV4 } from './EntityId.js';

const TIPO = 'OfertaId';

export class OfertaId extends EntityId<typeof TIPO> {
  private constructor(valor: string) {
    super(TIPO, valor);
  }

  static generar(): OfertaId {
    return new OfertaId(nuevoUuidV4());
  }

  static desdeString(valor: string): OfertaId {
    return new OfertaId(validarUuidV4(TIPO, valor));
  }
}
