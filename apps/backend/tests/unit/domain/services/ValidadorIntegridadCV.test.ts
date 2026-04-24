import { describe, it, expect } from 'vitest';
import { ValidadorIntegridadCV } from '@domain/services/ValidadorIntegridadCV.js';
import {
  Certificacion,
  ContenidoCV,
  DatosPersonales,
  Educacion,
  Email,
  Experiencia,
  Habilidad,
} from '@domain/value-objects/index.js';

const datos = DatosPersonales.crear({
  nombreCompleto: 'Juan',
  email: Email.crear('u@x.com'),
});
const expA = Experiencia.crear({
  empresa: 'Acme',
  puesto: 'Backend',
  fechaInicio: new Date('2022-01-01'),
  fechaFin: null,
  logros: ['logro original'],
});
const eduA = Educacion.crear({
  institucion: 'Uni',
  titulo: 'Ing',
  fechaInicio: new Date('2018-01-01'),
  fechaFin: new Date('2022-01-01'),
});
const certA = Certificacion.crear({
  nombre: 'AWS SAA',
  emisor: 'Amazon',
  fecha: new Date('2024-01-01'),
});
const habA = Habilidad.crear('TypeScript', 'avanzado');

const origen = ContenidoCV.crear({
  datosPersonales: datos,
  experiencias: [expA],
  educacion: [eduA],
  habilidades: [habA],
  idiomas: [],
  certificaciones: [certA],
});

const validador = new ValidadorIntegridadCV();

describe('ValidadorIntegridadCV', () => {
  it('acepta cuando el optimizado solo reformula contenido existente', () => {
    const expReformulada = Experiencia.crear({
      empresa: 'Acme',
      puesto: 'Backend',
      fechaInicio: new Date('2022-01-01'),
      fechaFin: null,
      logros: ['Reduje latencia 40% reformulado con verbo de acción'],
    });
    const optimizado = ContenidoCV.crear({
      datosPersonales: datos,
      experiencias: [expReformulada],
      educacion: [eduA],
      habilidades: [habA],
      idiomas: [],
      certificaciones: [certA],
    });
    expect(validador.validar(origen, optimizado).valido).toBe(true);
  });

  it('detecta experiencia inventada', () => {
    const expFake = Experiencia.crear({
      empresa: 'NASA',
      puesto: 'Astronauta',
      fechaInicio: new Date('2020-01-01'),
      fechaFin: null,
      logros: [],
    });
    const optimizado = ContenidoCV.crear({
      datosPersonales: datos,
      experiencias: [expA, expFake],
      educacion: [eduA],
      habilidades: [habA],
      idiomas: [],
      certificaciones: [certA],
    });
    const r = validador.validar(origen, optimizado);
    expect(r.valido).toBe(false);
    expect(r.problemas.some((p) => /Experiencia inventada/i.test(p))).toBe(true);
  });

  it('detecta habilidad agregada (superconjunto prohibido)', () => {
    const optimizado = ContenidoCV.crear({
      datosPersonales: datos,
      experiencias: [expA],
      educacion: [eduA],
      habilidades: [habA, Habilidad.crear('Rust', 'avanzado')],
      idiomas: [],
      certificaciones: [certA],
    });
    const r = validador.validar(origen, optimizado);
    expect(r.valido).toBe(false);
    expect(r.problemas[0]).toMatch(/Habilidad inventada/);
  });

  it('acepta subconjunto de habilidades originales', () => {
    const optimizado = ContenidoCV.crear({
      datosPersonales: datos,
      experiencias: [expA],
      educacion: [eduA],
      habilidades: [],
      idiomas: [],
      certificaciones: [certA],
    });
    expect(validador.validar(origen, optimizado).valido).toBe(true);
  });

  it('detecta educación y certificación inventadas', () => {
    const optimizado = ContenidoCV.crear({
      datosPersonales: datos,
      experiencias: [expA],
      educacion: [
        eduA,
        Educacion.crear({
          institucion: 'Harvard',
          titulo: 'PhD',
          fechaInicio: new Date('2015-01-01'),
          fechaFin: null,
        }),
      ],
      habilidades: [habA],
      idiomas: [],
      certificaciones: [
        certA,
        Certificacion.crear({ nombre: 'Fake', emisor: 'X', fecha: new Date('2024-01-01') }),
      ],
    });
    const r = validador.validar(origen, optimizado);
    expect(r.problemas.length).toBe(2);
  });
});
