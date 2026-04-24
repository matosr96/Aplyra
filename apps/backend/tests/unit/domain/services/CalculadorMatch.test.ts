import { describe, it, expect } from 'vitest';
import { CalculadorMatch } from '@domain/services/CalculadorMatch.js';
import { ExtractorKeywords } from '@domain/services/ExtractorKeywords.js';
import { Curriculum } from '@domain/entities/Curriculum.js';
import { OfertaTrabajo } from '@domain/entities/OfertaTrabajo.js';
import {
  DatosPersonales,
  Email,
  Experiencia,
  Educacion,
  Habilidad,
  UsuarioId,
} from '@domain/value-objects/index.js';

const usuarioId = UsuarioId.generar();
const extractor = new ExtractorKeywords();
const calculador = new CalculadorMatch(extractor);

const datos = DatosPersonales.crear({
  nombreCompleto: 'Juan Pérez',
  email: Email.crear('u@x.com'),
});

function cvCon(habilidades: string[], expDescripcion = 'Backend con node y mongo') {
  return Curriculum.crearManual(
    {
      titulo: 'CV Backend',
      datosPersonales: datos,
      experiencias: [
        Experiencia.crear({
          empresa: 'Acme',
          puesto: 'Backend',
          fechaInicio: new Date('2022-01-01'),
          fechaFin: null,
          logros: [expDescripcion],
        }),
      ],
      educacion: [
        Educacion.crear({
          institucion: 'Uni',
          titulo: 'Ingeniería',
          fechaInicio: new Date('2018-01-01'),
          fechaFin: new Date('2022-01-01'),
        }),
      ],
      habilidades: habilidades.map((h) => Habilidad.crear(h, 'avanzado')),
      idiomas: [],
      certificaciones: [],
    },
    usuarioId,
  );
}

function ofertaCon(descripcion: string) {
  const padding = ' el la de los las '.repeat(30);
  return OfertaTrabajo.crear(
    { titulo: 'Backend', empresa: null, descripcion: `${descripcion}${padding}` },
    usuarioId,
    extractor,
  );
}

describe('CalculadorMatch', () => {
  it('asigna alto score cuando habilidades cubren las keywords de la oferta', () => {
    const cv = cvCon(['typescript', 'fastify', 'mongodb']);
    const oferta = ofertaCon('typescript fastify mongodb');
    const analisis = calculador.calcular(cv, oferta);
    expect(analisis.score.valor()).toBeGreaterThan(50);
    expect(analisis.keywordsEncontradas).toContain('typescript');
  });

  it('lista keywords faltantes cuando no aparecen en el CV', () => {
    const cv = cvCon(['typescript']);
    const oferta = ofertaCon('necesitamos kafka kubernetes terraform');
    const analisis = calculador.calcular(cv, oferta);
    expect(analisis.keywordsFaltantes.length).toBeGreaterThan(0);
    expect(analisis.score.valor()).toBeLessThan(50);
  });

  it('apunta al curriculum y oferta correctos', () => {
    const cv = cvCon(['x']);
    const oferta = ofertaCon('descripcion básica de oferta');
    const analisis = calculador.calcular(cv, oferta);
    expect(analisis.curriculumId.equals(cv.id)).toBe(true);
    expect(analisis.ofertaId.equals(oferta.id)).toBe(true);
  });
});
