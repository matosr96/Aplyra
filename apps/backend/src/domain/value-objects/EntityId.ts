import { v4 as generarUuid, validate as esUuid, version as versionUuid } from 'uuid';
import { IdInvalidoError } from '../errors/IdInvalidoError.js';

export abstract class EntityId<Marca extends string> {
  private readonly _valor: string;
  private readonly _marca: Marca;

  protected constructor(marca: Marca, valor: string) {
    this._marca = marca;
    this._valor = valor;
  }

  valor(): string {
    return this._valor;
  }

  equals(otro: EntityId<Marca>): boolean {
    return this._marca === otro._marca && this._valor === otro._valor;
  }
}

export function nuevoUuidV4(): string {
  return generarUuid();
}

export function validarUuidV4(tipoId: string, valor: unknown): string {
  if (typeof valor !== 'string' || !esUuid(valor) || versionUuid(valor) !== 4) {
    throw new IdInvalidoError(tipoId, String(valor));
  }
  return valor;
}
