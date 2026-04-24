import { describe, it, expect } from 'vitest';
import { OfertaTrabajo } from '@domain/entities/OfertaTrabajo.js';
import { UsuarioId } from '@domain/value-objects/UsuarioId.js';
import { OfertaInsuficienteError } from '@domain/errors/OfertaInsuficienteError.js';
import type { ExtractorPalabrasClave } from '@domain/services/contratos.js';

const usuarioId = UsuarioId.generar();
const extractorStub: ExtractorPalabrasClave = {
  extraerDe: (texto) =>
    texto
      .toLowerCase()
      .match(/\b[a-z]{3,}\b/g)
      ?.slice(0, 10) ?? [],
};

const palabraIndex = (i: number): string => `palabra${'a'.repeat((i % 4) + 1)}`;
const descripcionLarga = Array.from({ length: 120 }, (_, i) => palabraIndex(i)).join(' ');
const descripcionCorta = 'pocas palabras nada más';

describe('OfertaTrabajo.crear', () => {
  it('acepta descripciones con ≥100 palabras y extrae keywords', () => {
    const oferta = OfertaTrabajo.crear(
      { titulo: 'Backend Senior', empresa: 'Acme', descripcion: descripcionLarga },
      usuarioId,
      extractorStub,
      new Date('2026-04-23'),
    );
    expect(oferta.contarPalabras()).toBe(120);
    expect(oferta.keywordsExtraidas.length).toBeGreaterThan(0);
    expect(oferta.empresa).toBe('Acme');
  });

  it('rechaza descripción con menos de 100 palabras', () => {
    expect(() =>
      OfertaTrabajo.crear(
        { titulo: 'X', empresa: null, descripcion: descripcionCorta },
        usuarioId,
        extractorStub,
      ),
    ).toThrow(OfertaInsuficienteError);
  });

  it('normaliza empresa vacía a null', () => {
    const oferta = OfertaTrabajo.crear(
      { titulo: 'X', empresa: '   ', descripcion: descripcionLarga },
      usuarioId,
      extractorStub,
    );
    expect(oferta.empresa).toBeNull();
  });

  it('rechaza titulo vacío', () => {
    expect(() =>
      OfertaTrabajo.crear(
        { titulo: '  ', empresa: null, descripcion: descripcionLarga },
        usuarioId,
        extractorStub,
      ),
    ).toThrow();
  });
});
