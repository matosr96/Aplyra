import { describe, expect, it } from 'vitest';
import { AnalisisMatchIACodec } from '@infrastructure/ai/AnalisisMatchIACodec.js';

describe('AnalisisMatchIACodec.fromJSON', () => {
  it('parsea un JSON completo', () => {
    const r = AnalisisMatchIACodec.fromJSON({
      score: 78,
      keywordsEncontradas: ['React', 'TypeScript'],
      keywordsFaltantes: ['Docker', 'Kubernetes'],
      sugerenciasPorSeccion: {
        habilidades: ['Añade Docker si lo has usado.', 'Menciona Kubernetes en proyectos cloud.'],
        experiencia: ['Reformula logros con verbos de acción.'],
      },
    });
    expect(r.score).toBe(78);
    expect(r.keywordsEncontradas).toEqual(['React', 'TypeScript']);
    expect(r.keywordsFaltantes).toEqual(['Docker', 'Kubernetes']);
    expect(r.sugerenciasPorSeccion.get('habilidades')).toHaveLength(2);
    expect(r.sugerenciasPorSeccion.get('experiencia')).toHaveLength(1);
  });

  it('clampa score fuera de rango [0, 100]', () => {
    expect(AnalisisMatchIACodec.fromJSON({ score: 150 }).score).toBe(100);
    expect(AnalisisMatchIACodec.fromJSON({ score: -10 }).score).toBe(0);
    expect(AnalisisMatchIACodec.fromJSON({ score: 'no-numero' }).score).toBe(0);
    expect(AnalisisMatchIACodec.fromJSON({ score: 73.6 }).score).toBe(74);
  });

  it('descarta secciones de sugerencias no válidas', () => {
    const r = AnalisisMatchIACodec.fromJSON({
      score: 50,
      sugerenciasPorSeccion: {
        habilidades: ['valida'],
        seccionInventada: ['no debería entrar'],
      },
    });
    expect(r.sugerenciasPorSeccion.has('habilidades')).toBe(true);
    expect(r.sugerenciasPorSeccion.has('seccionInventada')).toBe(false);
  });

  it('limita sugerencias a 5 por sección', () => {
    const lista = Array.from({ length: 12 }, (_, i) => `sugerencia ${i}`);
    const r = AnalisisMatchIACodec.fromJSON({
      score: 50,
      sugerenciasPorSeccion: { habilidades: lista },
    });
    expect(r.sugerenciasPorSeccion.get('habilidades')).toHaveLength(5);
  });

  it('trunca sugerencias muy largas', () => {
    const larga = 'x'.repeat(500);
    const r = AnalisisMatchIACodec.fromJSON({
      score: 50,
      sugerenciasPorSeccion: { habilidades: [larga] },
    });
    expect(r.sugerenciasPorSeccion.get('habilidades')?.[0]?.length).toBeLessThanOrEqual(200);
  });

  it('descarta strings vacíos en arrays', () => {
    const r = AnalisisMatchIACodec.fromJSON({
      score: 50,
      keywordsEncontradas: ['React', '', '   ', 'TypeScript'],
      keywordsFaltantes: [123, null, 'Docker'],
    });
    expect(r.keywordsEncontradas).toEqual(['React', 'TypeScript']);
    expect(r.keywordsFaltantes).toEqual(['Docker']);
  });

  it('tolera input parcial sin lanzar', () => {
    expect(() => AnalisisMatchIACodec.fromJSON({})).not.toThrow();
    const r = AnalisisMatchIACodec.fromJSON({});
    expect(r.score).toBe(0);
    expect(r.keywordsEncontradas).toEqual([]);
    expect(r.keywordsFaltantes).toEqual([]);
    expect(r.sugerenciasPorSeccion.size).toBe(0);
  });

  it('tolera input null', () => {
    expect(() => AnalisisMatchIACodec.fromJSON(null)).not.toThrow();
  });
});
