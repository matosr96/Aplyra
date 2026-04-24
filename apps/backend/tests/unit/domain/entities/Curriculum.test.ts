import { describe, it, expect } from 'vitest';
import { Curriculum } from '@domain/entities/Curriculum.js';
import {
  DatosPersonales,
  Email,
  Experiencia,
  Educacion,
  Habilidad,
  Idioma,
  Certificacion,
  UsuarioId,
} from '@domain/value-objects/index.js';

const usuarioId = UsuarioId.generar();
const email = Email.crear('user@example.com');
const datos = DatosPersonales.crear({ nombreCompleto: 'Juan Pérez', email });
const fecha = new Date('2026-04-23T00:00:00Z');

const experienciaA = Experiencia.crear({
  empresa: 'Acme',
  puesto: 'Backend',
  fechaInicio: new Date('2020-01-01'),
  fechaFin: new Date('2022-01-01'),
  logros: ['Optimicé queries'],
});

const educacionA = Educacion.crear({
  institucion: 'Universidad de Cartagena',
  titulo: 'Ingeniería',
  fechaInicio: new Date('2014-01-01'),
  fechaFin: new Date('2019-01-01'),
});

function crear(opts: Partial<{ experiencias: Experiencia[]; educacion: Educacion[] }> = {}) {
  return Curriculum.crearManual(
    {
      titulo: 'CV Backend',
      datosPersonales: datos,
      experiencias: opts.experiencias ?? [experienciaA],
      educacion: opts.educacion ?? [],
      habilidades: [Habilidad.crear('TypeScript', 'avanzado')],
      idiomas: [Idioma.crear('Inglés', 'B2')],
      certificaciones: [Certificacion.crear({ nombre: 'X', emisor: 'Y', fecha })],
    },
    usuarioId,
    fecha,
  );
}

describe('Curriculum', () => {
  it('crearManual asigna id, fechas y expone contenido completo', () => {
    const cv = crear();
    expect(cv.id.valor()).toBeTypeOf('string');
    expect(cv.usuarioId.equals(usuarioId)).toBe(true);
    expect(cv.titulo).toBe('CV Backend');
    expect(cv.fechaCreacion).toEqual(fecha);
    expect(cv.fechaUltimaActualizacion).toEqual(fecha);
    expect(cv.datosPersonales.nombreCompleto).toBe('Juan Pérez');
    expect(cv.experiencias.length).toBe(1);
  });

  it('crearDesdeParser produce el mismo resultado que crearManual', () => {
    const cv = Curriculum.crearDesdeParser(
      {
        titulo: 'CV Parser',
        datosPersonales: datos,
        experiencias: [experienciaA],
        educacion: [],
        habilidades: [],
        idiomas: [],
        certificaciones: [],
      },
      usuarioId,
      fecha,
    );
    expect(cv.titulo).toBe('CV Parser');
  });

  it('rechaza título menor a 3 caracteres', () => {
    expect(() =>
      Curriculum.crearManual(
        {
          titulo: 'AB',
          datosPersonales: datos,
          experiencias: [experienciaA],
          educacion: [],
          habilidades: [],
          idiomas: [],
          certificaciones: [],
        },
        usuarioId,
      ),
    ).toThrow();
  });

  it('agregarExperiencia actualiza experiencias y fechaUltimaActualizacion', () => {
    const cv = crear();
    const nueva = Experiencia.crear({
      empresa: 'Beta',
      puesto: 'Lead',
      fechaInicio: new Date('2023-01-01'),
      fechaFin: null,
      logros: [],
    });
    const despues = new Date('2026-05-01');
    cv.agregarExperiencia(nueva, despues);
    expect(cv.experiencias.length).toBe(2);
    expect(cv.fechaUltimaActualizacion).toEqual(despues);
  });

  it('obtenerTextoCompleto incluye título y contenido', () => {
    const texto = crear().obtenerTextoCompleto();
    expect(texto).toMatch(/CV Backend/);
    expect(texto).toMatch(/Acme/);
    expect(texto).toMatch(/TypeScript/);
  });

  it('validarCompletitud falla cuando no hay experiencia ni educación', () => {
    const cv = crear({ experiencias: [], educacion: [] });
    const r = cv.validarCompletitud();
    expect(r.valido).toBe(false);
    expect(r.problemas[0]).toMatch(/al menos una experiencia/);
  });

  it('validarCompletitud pasa con sólo educación', () => {
    const cv = crear({ experiencias: [], educacion: [educacionA] });
    expect(cv.validarCompletitud().valido).toBe(true);
  });
});
