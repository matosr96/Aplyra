import { EntityId, nuevoUuidV4, validarUuidV4 } from './EntityId.js';

const TIPO = 'UsuarioId';

export class UsuarioId extends EntityId<typeof TIPO> {
  private constructor(valor: string) {
    super(TIPO, valor);
  }

  static generar(): UsuarioId {
    return new UsuarioId(nuevoUuidV4());
  }

  static desdeString(valor: string): UsuarioId {
    return new UsuarioId(validarUuidV4(TIPO, valor));
  }
}
