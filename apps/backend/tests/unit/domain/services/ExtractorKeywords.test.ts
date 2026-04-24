import { describe, it, expect } from 'vitest';
import { ExtractorKeywords } from '@domain/services/ExtractorKeywords.js';

describe('ExtractorKeywords', () => {
  const extractor = new ExtractorKeywords();

  it('devuelve [] para texto vacío', () => {
    expect(extractor.extraerDe('')).toEqual([]);
  });

  it('descarta stopwords en español', () => {
    const ks = extractor.extraerDe('el desarrollador trabaja con la base de datos');
    expect(ks).not.toContain('el');
    expect(ks).not.toContain('de');
    expect(ks).toContain('desarrollador');
  });

  it('descarta stopwords en inglés', () => {
    const ks = extractor.extraerDe('the senior backend engineer with experience');
    expect(ks).not.toContain('the');
    expect(ks).not.toContain('with');
    expect(ks).toContain('senior');
    expect(ks).toContain('backend');
  });

  it('detecta n-gramas técnicos conocidos', () => {
    const ks = extractor.extraerDe('Buscamos experto en machine learning y react native');
    expect(ks).toContain('machine learning');
    expect(ks).toContain('react native');
  });

  it('ordena por frecuencia descendente y deduplica', () => {
    const ks = extractor.extraerDe('python python python java java rust');
    expect(ks[0]).toBe('python');
    expect(ks[1]).toBe('java');
    expect(ks[2]).toBe('rust');
  });

  it('descarta tokens menores a 3 caracteres', () => {
    const ks = extractor.extraerDe('go js py kotlin');
    expect(ks).not.toContain('go');
    expect(ks).not.toContain('js');
    expect(ks).toContain('kotlin');
  });
});
