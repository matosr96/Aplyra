import { EntityId } from './EntityId.js';

export class OfertaId extends EntityId<'OfertaId'> {
  private constructor(valor: string) {
    super('OfertaId', valor);
  }

  static generar(): OfertaId {
    return new OfertaId(EntityId['nuevoValor']());
  }

  static desdeString(valor: string): OfertaId {
    return new OfertaId(EntityId['validar']('OfertaId', valor));
  }
}
