import { describe, it, expect } from 'vitest';
import {
  DatosPersonales,
  Experiencia,
  Educacion,
  Habilidad,
  Idioma,
  Certificacion,
  ContenidoCV,
  Email,
} from '@domain/value-objects/index.js';

const emailValido = Email.crear('user@example.com');

describe('DatosPersonales', () => {
  it('crea con campos opcionales por defecto en null', () => {
    const dp = DatosPersonales.crear({ nombreCompleto: 'Matos Rodríguez', email: emailValido });
    expect(dp.nombreCompleto).toBe('Matos Rodríguez');
    expect(dp.telefono).toBeNull();
    expect(dp.linkedin).toBeNull();
  });

  it('rechaza nombre menor a 2 caracteres', () => {
    expect(() => DatosPersonales.crear({ nombreCompleto: 'A', email: emailValido })).toThrow();
  });

  it('recorta espacios del nombre', () => {
    const dp = DatosPersonales.crear({ nombreCompleto: '  Juan Pérez  ', email: emailValido });
    expect(dp.nombreCompleto).toBe('Juan Pérez');
  });
});

describe('Experiencia', () => {
  const baseValida = {
    empresa: 'Acme',
    puesto: 'Backend Engineer',
    fechaInicio: new Date('2022-01-01'),
    fechaFin: new Date('2023-12-31'),
    logros: ['Reduje latencia 40%'],
  };

  it('crea correctamente con datos válidos', () => {
    const exp = Experiencia.crear(baseValida);
    expect(exp.empresa).toBe('Acme');
    expect(exp.logros.length).toBe(1);
  });

  it('acepta fechaFin null (puesto actual)', () => {
    const exp = Experiencia.crear({ ...baseValida, fechaFin: null });
    expect(exp.fechaFin).toBeNull();
  });

  it('rechaza fechaFin anterior a fechaInicio', () => {
    expect(() => Experiencia.crear({ ...baseValida, fechaFin: new Date('2021-01-01') })).toThrow(
      /anterior/,
    );
  });

  it('rechaza empresa o puesto vacío', () => {
    expect(() => Experiencia.crear({ ...baseValida, empresa: ' ' })).toThrow();
    expect(() => Experiencia.crear({ ...baseValida, puesto: '' })).toThrow();
  });

  it('descarta logros vacíos', () => {
    const exp = Experiencia.crear({ ...baseValida, logros: ['logro 1', '   ', 'logro 2'] });
    expect(exp.logros).toEqual(['logro 1', 'logro 2']);
  });

  it('mismaIdentidad ignora capitalización y compara fechas exactas', () => {
    const a = Experiencia.crear(baseValida);
    const b = Experiencia.crear({ ...baseValida, empresa: 'ACME' });
    expect(a.mismaIdentidad(b)).toBe(true);
  });
});

describe('Educacion', () => {
  const base = {
    institucion: 'Universidad de Cartagena',
    titulo: 'Ingeniería de Sistemas',
    fechaInicio: new Date('2018-08-01'),
    fechaFin: new Date('2023-06-30'),
  };

  it('crea correctamente', () => {
    expect(Educacion.crear(base).institucion).toBe('Universidad de Cartagena');
  });

  it('rechaza fechaFin anterior a fechaInicio', () => {
    expect(() => Educacion.crear({ ...base, fechaFin: new Date('2017-01-01') })).toThrow();
  });
});

describe('Habilidad', () => {
  it('acepta niveles válidos', () => {
    expect(Habilidad.crear('TypeScript', 'avanzado').nivel).toBe('avanzado');
  });

  it('rechaza nivel inválido', () => {
    expect(() => Habilidad.crear('X', 'magico' as never)).toThrow(/nivel inválido/);
  });

  it('rechaza nombre vacío', () => {
    expect(() => Habilidad.crear(' ', 'basico')).toThrow();
  });
});

describe('Idioma', () => {
  it('acepta nivel CEFR válido', () => {
    expect(Idioma.crear('Inglés', 'C1').nivel).toBe('C1');
  });

  it('rechaza nivel inválido', () => {
    expect(() => Idioma.crear('Inglés', 'D9' as never)).toThrow();
  });
});

describe('Certificacion', () => {
  it('crea correctamente', () => {
    const cert = Certificacion.crear({
      nombre: 'AWS SAA',
      emisor: 'Amazon',
      fecha: new Date('2024-01-01'),
    });
    expect(cert.nombre).toBe('AWS SAA');
  });

  it('rechaza fecha inválida', () => {
    expect(() =>
      Certificacion.crear({ nombre: 'X', emisor: 'Y', fecha: new Date('invalid') }),
    ).toThrow();
  });
});

describe('ContenidoCV', () => {
  it('compone bundle inmutable y devuelve texto agregado', () => {
    const cv = ContenidoCV.crear({
      datosPersonales: DatosPersonales.crear({ nombreCompleto: 'Juan', email: emailValido }),
      experiencias: [
        Experiencia.crear({
          empresa: 'Acme',
          puesto: 'Dev',
          fechaInicio: new Date('2022-01-01'),
          fechaFin: null,
          logros: ['logro X'],
        }),
      ],
      educacion: [],
      habilidades: [Habilidad.crear('Go', 'experto')],
      idiomas: [Idioma.crear('Inglés', 'B2')],
      certificaciones: [],
    });
    const texto = cv.obtenerTextoCompleto();
    expect(texto).toMatch(/Juan/);
    expect(texto).toMatch(/Acme/);
    expect(texto).toMatch(/Go/);
    expect(texto).toMatch(/Inglés/);
    expect(Object.isFrozen(cv.experiencias)).toBe(true);
  });
});
