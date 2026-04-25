import { describe, it, expect } from 'vitest';
import { Plantilla, PLANTILLAS } from '@domain/value-objects/Plantilla.js';
import { PlantillaInvalidaError } from '@domain/errors/PlantillaInvalidaError.js';

describe('Plantilla', () => {
  it.each([...PLANTILLAS])('acepta plantilla válida: %s', (id) => {
    expect(Plantilla.crear(id).valor()).toBe(id);
  });

  it.each(['', 'minimal', 'CLASICA', 'classic'])('rechaza plantilla inválida: %s', (id) => {
    expect(() => Plantilla.crear(id)).toThrow(PlantillaInvalidaError);
  });

  it('defecto() devuelve clasica', () => {
    expect(Plantilla.defecto().valor()).toBe('clasica');
  });

  it('equals compara por valor', () => {
    expect(Plantilla.crear('moderna').equals(Plantilla.crear('moderna'))).toBe(true);
    expect(Plantilla.crear('moderna').equals(Plantilla.crear('harvard'))).toBe(false);
  });
});
