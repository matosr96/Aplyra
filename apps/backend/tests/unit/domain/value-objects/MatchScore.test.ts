import { describe, it, expect } from 'vitest';
import { MatchScore } from '@domain/value-objects/MatchScore.js';
import { MatchScoreInvalidoError } from '@domain/errors/MatchScoreInvalidoError.js';

describe('MatchScore', () => {
  it('acepta valores en el rango [0, 100]', () => {
    expect(MatchScore.crear(0).valor()).toBe(0);
    expect(MatchScore.crear(100).valor()).toBe(100);
    expect(MatchScore.crear(73.456).valor()).toBe(73.46);
  });

  it.each([-1, 101, NaN])('rechaza %s', (v) => {
    expect(() => MatchScore.crear(v)).toThrow(MatchScoreInvalidoError);
  });

  it('rechaza valores no numéricos', () => {
    expect(() => MatchScore.crear('50' as unknown as number)).toThrow(MatchScoreInvalidoError);
  });

  it('clasifica correctamente según umbrales', () => {
    expect(MatchScore.crear(20).esBajo()).toBe(true);
    expect(MatchScore.crear(39.99).esBajo()).toBe(true);
    expect(MatchScore.crear(40).esBajo()).toBe(false);

    expect(MatchScore.crear(69).esAceptable()).toBe(false);
    expect(MatchScore.crear(70).esAceptable()).toBe(true);

    expect(MatchScore.crear(89).esExcelente()).toBe(false);
    expect(MatchScore.crear(90).esExcelente()).toBe(true);
  });

  it('equals compara por valor', () => {
    expect(MatchScore.crear(50).equals(MatchScore.crear(50))).toBe(true);
    expect(MatchScore.crear(50).equals(MatchScore.crear(51))).toBe(false);
  });
});
