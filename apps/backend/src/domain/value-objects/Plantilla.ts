import { PlantillaInvalidaError } from '../errors/PlantillaInvalidaError.js';

export const PLANTILLAS = ['clasica', 'moderna', 'harvard'] as const;
export type IdPlantilla = (typeof PLANTILLAS)[number];

export class Plantilla {
  private readonly _valor: IdPlantilla;

  private constructor(valor: IdPlantilla) {
    this._valor = valor;
  }

  static crear(valor: string): Plantilla {
    if (!(PLANTILLAS as readonly string[]).includes(valor)) {
      throw new PlantillaInvalidaError(valor);
    }
    return new Plantilla(valor as IdPlantilla);
  }

  static defecto(): Plantilla {
    return new Plantilla('clasica');
  }

  valor(): IdPlantilla {
    return this._valor;
  }

  equals(otra: Plantilla): boolean {
    return this._valor === otra._valor;
  }
}
