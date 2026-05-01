import { describe, expect, it } from 'vitest';
import { CalculadorSimilitudOfertas } from '@domain/services/CalculadorSimilitudOfertas.js';

describe('CalculadorSimilitudOfertas.jaccard', () => {
  it('devuelve 1 cuando ambos sets son iguales', () => {
    expect(CalculadorSimilitudOfertas.jaccard(['a', 'b'], ['b', 'a'])).toBe(1);
  });

  it('devuelve 0 sin overlap', () => {
    expect(CalculadorSimilitudOfertas.jaccard(['a', 'b'], ['c', 'd'])).toBe(0);
  });

  it('calcula |inter| / |union| correctamente', () => {
    expect(CalculadorSimilitudOfertas.jaccard(['a', 'b', 'c'], ['b', 'c', 'd'])).toBeCloseTo(2 / 4);
  });

  it('normaliza a minúsculas y trim', () => {
    expect(CalculadorSimilitudOfertas.jaccard(['React', ' Node '], ['node', 'react'])).toBe(1);
  });

  it('trata sets vacíos: ambos vacíos = 1, uno vacío = 0', () => {
    expect(CalculadorSimilitudOfertas.jaccard([], [])).toBe(1);
    expect(CalculadorSimilitudOfertas.jaccard([], ['a'])).toBe(0);
  });

  it('esSimilar respeta el umbral', () => {
    expect(CalculadorSimilitudOfertas.esSimilar(['a', 'b', 'c'], ['a', 'b', 'd'], 0.6)).toBe(false);
    expect(CalculadorSimilitudOfertas.esSimilar(['a', 'b', 'c'], ['a', 'b', 'c'], 0.6)).toBe(true);
  });
});
