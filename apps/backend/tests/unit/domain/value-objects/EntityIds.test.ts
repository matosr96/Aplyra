import { describe, it, expect } from 'vitest';
import {
  UsuarioId,
  CurriculumId,
  OfertaId,
  CurriculumOptimizadoId,
} from '@domain/value-objects/index.js';
import { IdInvalidoError } from '@domain/errors/IdInvalidoError.js';

const UUID_V4 = '550e8400-e29b-41d4-a716-446655440000';
const UUID_V1 = '1a2b3c4d-1a2b-11ef-8080-0242ac120002';

describe('IDs de dominio (UsuarioId, CurriculumId, OfertaId, CurriculumOptimizadoId)', () => {
  const fabricas = [
    ['UsuarioId', UsuarioId],
    ['CurriculumId', CurriculumId],
    ['OfertaId', OfertaId],
    ['CurriculumOptimizadoId', CurriculumOptimizadoId],
  ] as const;

  it.each(fabricas)('%s.generar() devuelve un UUID v4 válido', (_nombre, Clase) => {
    const id = Clase.generar();
    expect(id.valor()).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
  });

  it.each(fabricas)('%s.desdeString() acepta UUID v4', (_nombre, Clase) => {
    expect(Clase.desdeString(UUID_V4).valor()).toBe(UUID_V4);
  });

  it.each(fabricas)('%s.desdeString() rechaza strings no-UUID', (_nombre, Clase) => {
    expect(() => Clase.desdeString('no-es-uuid')).toThrow(IdInvalidoError);
  });

  it.each(fabricas)('%s.desdeString() rechaza UUIDs que no son v4', (_nombre, Clase) => {
    expect(() => Clase.desdeString(UUID_V1)).toThrow(IdInvalidoError);
  });

  it('equals devuelve true solo si tipo y valor coinciden', () => {
    const a = UsuarioId.desdeString(UUID_V4);
    const b = UsuarioId.desdeString(UUID_V4);
    expect(a.equals(b)).toBe(true);
  });

  it('dos IDs nuevos del mismo tipo son distintos', () => {
    expect(UsuarioId.generar().equals(UsuarioId.generar())).toBe(false);
  });
});
