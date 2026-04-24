import { describe, it, expect } from 'vitest';
import { AnalisisMatch } from '@domain/entities/AnalisisMatch.js';
import { MatchScore } from '@domain/value-objects/MatchScore.js';
import { CurriculumId } from '@domain/value-objects/CurriculumId.js';
import { OfertaId } from '@domain/value-objects/OfertaId.js';
import type { CalculadorDeMatch } from '@domain/services/contratos.js';

const curriculumId = CurriculumId.generar();
const ofertaId = OfertaId.generar();

function hacerAnalisis(score: number): AnalisisMatch {
  return AnalisisMatch.crear({
    curriculumId,
    ofertaId,
    score: MatchScore.crear(score),
    keywordsEncontradas: ['typescript', 'fastify'],
    keywordsFaltantes: ['kafka'],
  });
}

describe('AnalisisMatch', () => {
  it('crea con score y keywords, congela listas', () => {
    const a = hacerAnalisis(75);
    expect(a.score.valor()).toBe(75);
    expect(Object.isFrozen(a.keywordsEncontradas)).toBe(true);
    expect(a.fechaAnalisis).toBeInstanceOf(Date);
  });

  it('esScoreAceptable refleja el VO MatchScore', () => {
    expect(hacerAnalisis(69).esScoreAceptable()).toBe(false);
    expect(hacerAnalisis(70).esScoreAceptable()).toBe(true);
  });

  it('calcular delega al calculador inyectado', () => {
    const esperado = hacerAnalisis(50);
    const calculador: CalculadorDeMatch = { calcular: () => esperado };
    const resultado = AnalisisMatch.calcular(
      { id: curriculumId } as never,
      { id: ofertaId } as never,
      calculador,
    );
    expect(resultado).toBe(esperado);
  });
});
