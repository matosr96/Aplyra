import { describe, it, expect } from 'vitest';
import { CurriculumOptimizado } from '@domain/entities/CurriculumOptimizado.js';
import { CurriculumInvalidoError } from '@domain/errors/CurriculumInvalidoError.js';
import {
  ContenidoCV,
  CurriculumId,
  DatosPersonales,
  Email,
  Experiencia,
  MatchScore,
  OfertaId,
  Plantilla,
  UsuarioId,
} from '@domain/value-objects/index.js';
import type { ValidadorDeIntegridad } from '@domain/services/contratos.js';

const datos = DatosPersonales.crear({
  nombreCompleto: 'Juan Pérez',
  email: Email.crear('u@x.com'),
});
const exp = Experiencia.crear({
  empresa: 'Acme',
  puesto: 'Dev',
  fechaInicio: new Date('2022-01-01'),
  fechaFin: null,
  logros: ['x'],
});
const contenido = ContenidoCV.crear({
  datosPersonales: datos,
  experiencias: [exp],
  educacion: [],
  habilidades: [],
  idiomas: [],
  certificaciones: [],
});

const ok: ValidadorDeIntegridad = { validar: () => ({ valido: true, problemas: [] }) };
const falla: ValidadorDeIntegridad = {
  validar: () => ({ valido: false, problemas: ['experiencia inventada'] }),
};

function crearInput(scoreOriginal: number, scoreOptimizado: number) {
  return {
    curriculumOrigenId: CurriculumId.generar(),
    ofertaId: OfertaId.generar(),
    usuarioId: UsuarioId.generar(),
    contenidoOrigen: contenido,
    contenidoOptimizado: contenido,
    scoreOriginal: MatchScore.crear(scoreOriginal),
    scoreOptimizado: MatchScore.crear(scoreOptimizado),
  };
}

describe('CurriculumOptimizado.crear', () => {
  it('construye cuando el validador pasa y el score mejora', () => {
    const cv = CurriculumOptimizado.crear(crearInput(40, 85), ok, new Date('2026-04-23'));
    expect(cv.scoreOriginal.valor()).toBe(40);
    expect(cv.scoreOptimizado.valor()).toBe(85);
    expect(cv.version).toBe(1);
    expect(cv.plantilla.valor()).toBe('clasica');
  });

  it('respeta plantilla explícita pasada en input', () => {
    const cv = CurriculumOptimizado.crear(
      { ...crearInput(40, 85), plantilla: Plantilla.crear('moderna') },
      ok,
    );
    expect(cv.plantilla.valor()).toBe('moderna');
  });

  it('lanza CurriculumInvalidoError si el validador detecta invención', () => {
    expect(() => CurriculumOptimizado.crear(crearInput(40, 50), falla)).toThrow(
      CurriculumInvalidoError,
    );
  });

  it('lanza CurriculumInvalidoError si score optimizado < original', () => {
    expect(() => CurriculumOptimizado.crear(crearInput(80, 70), ok)).toThrow(
      CurriculumInvalidoError,
    );
  });

  it('obtenerMejoraPct calcula % correctamente', () => {
    const cv = CurriculumOptimizado.crear(crearInput(40, 80), ok);
    expect(cv.obtenerMejoraPct()).toBe(100);
  });

  it('obtenerMejoraPct devuelve 0 cuando ambos scores son 0', () => {
    const cv = CurriculumOptimizado.crear(crearInput(0, 0), ok);
    expect(cv.obtenerMejoraPct()).toBe(0);
  });

  it('obtenerMejoraPct devuelve 100 cuando original es 0 y optimizado > 0', () => {
    const cv = CurriculumOptimizado.crear(crearInput(0, 50), ok);
    expect(cv.obtenerMejoraPct()).toBe(100);
  });
});
