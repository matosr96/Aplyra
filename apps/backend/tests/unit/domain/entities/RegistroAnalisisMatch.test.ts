import { describe, expect, it } from 'vitest';
import { RegistroAnalisisMatch } from '@domain/entities/RegistroAnalisisMatch.js';
import { CurriculumId } from '@domain/value-objects/CurriculumId.js';
import { OfertaId } from '@domain/value-objects/OfertaId.js';
import { UsuarioId } from '@domain/value-objects/UsuarioId.js';
import type {
  AnalisisBasePersistido,
  AnalisisDetalladoPersistido,
} from '@domain/entities/RegistroAnalisisMatch.js';

const baseDummy: AnalisisBasePersistido = {
  score: 70,
  keywordsEncontradas: ['a'],
  keywordsFaltantes: ['b'],
  sugerenciasPorSeccion: {},
};
const detalladoDummy: AnalisisDetalladoPersistido = {
  veredicto: { nivelEncaje: 'medio', recomendacion: 'aplicar_con_ajustes', razonBreve: 'x' },
  resumenEjecutivo: 'r',
  alineacionSeniority: { nivelDetectadoCV: '1', nivelRequeridoOferta: '2', brecha: 'alineado' },
  fortalezasClave: [],
  brechasCriticas: [],
  riesgosATS: [],
  planDeAccion: [],
  skillsTransferibles: [],
  preguntasEntrevistaProbables: [],
  ganchoNarrativo: 'g',
};

function crear(ahora?: Date) {
  return RegistroAnalisisMatch.crear(
    {
      usuarioId: UsuarioId.generar(),
      curriculumId: CurriculumId.generar(),
      hashCV: 'hash',
      ofertaIdOriginal: OfertaId.generar(),
      tituloOferta: 'Backend',
      keywordsOferta: ['a', 'b'],
      analisisBase: baseDummy,
      analisisDetallado: detalladoDummy,
    },
    ahora,
  );
}

describe('RegistroAnalisisMatch', () => {
  it('crea con conteoReusos = 0 y fechaUltimoUso = fechaCreacion', () => {
    const ahora = new Date('2026-01-01T00:00:00Z');
    const r = crear(ahora);
    expect(r.conteoReusos).toBe(0);
    expect(r.fechaCreacion).toEqual(ahora);
    expect(r.fechaUltimoUso).toEqual(ahora);
  });

  it('registrarReuso incrementa conteo y actualiza fechaUltimoUso', () => {
    const r = crear(new Date('2026-01-01T00:00:00Z'));
    r.registrarReuso(new Date('2026-01-05T00:00:00Z'));
    expect(r.conteoReusos).toBe(1);
    expect(r.fechaUltimoUso).toEqual(new Date('2026-01-05T00:00:00Z'));
    r.registrarReuso(new Date('2026-01-10T00:00:00Z'));
    expect(r.conteoReusos).toBe(2);
  });

  it('edadEnDias devuelve días enteros desde fechaCreacion', () => {
    const r = crear(new Date('2026-01-01T00:00:00Z'));
    expect(r.edadEnDias(new Date('2026-01-01T12:00:00Z'))).toBe(0);
    expect(r.edadEnDias(new Date('2026-01-11T00:00:00Z'))).toBe(10);
  });
});
