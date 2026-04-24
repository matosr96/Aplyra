import { EntityId } from './EntityId.js';

export class UsuarioId extends EntityId<'UsuarioId'> {
  private constructor(valor: string) {
    super('UsuarioId', valor);
  }

  static generar(): UsuarioId {
    return new UsuarioId(EntityId['nuevoValor']());
  }

  static desdeString(valor: string): UsuarioId {
    return new UsuarioId(EntityId['validar']('UsuarioId', valor));
  }
}
