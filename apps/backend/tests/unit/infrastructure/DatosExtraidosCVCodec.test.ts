import { describe, expect, it } from 'vitest';
import { DatosExtraidosCVCodec } from '@infrastructure/ai/DatosExtraidosCVCodec.js';

describe('DatosExtraidosCVCodec.fromJSON', () => {
  it('parsea un JSON completo con todos los campos', () => {
    const r = DatosExtraidosCVCodec.fromJSON({
      datosPersonales: {
        nombreCompleto: 'Ana Pérez',
        email: 'ana@example.com',
        telefono: '+57 300 1234567',
        ubicacion: 'Cartagena, Colombia',
        linkedin: 'linkedin.com/in/ana',
        github: 'github.com/ana',
        portfolio: null,
      },
      experiencias: [
        {
          empresa: 'Acme',
          puesto: 'Backend',
          fechaInicio: '2022-01-01',
          fechaFin: '2024-06-30',
          logros: ['Reduje latencia 40%', 'Migré a TS'],
        },
      ],
      educacion: [
        {
          institucion: 'Unicartagena',
          titulo: 'Ing. Sistemas',
          fechaInicio: '2018-01-01',
          fechaFin: '2022-12-15',
        },
      ],
      habilidades: [{ nombre: 'TypeScript', nivel: 'avanzado' }],
      idiomas: [{ nombre: 'Inglés', nivel: 'C1' }],
      certificaciones: [{ nombre: 'AWS Cloud', emisor: 'AWS', fecha: '2023-05-10' }],
    });

    expect(r.datosPersonales.nombreCompleto).toBe('Ana Pérez');
    expect(r.datosPersonales.email.valor()).toBe('ana@example.com');
    expect(r.experiencias).toHaveLength(1);
    expect(r.experiencias[0]?.logros).toEqual(['Reduje latencia 40%', 'Migré a TS']);
    expect(r.educacion[0]?.fechaFin?.toISOString().slice(0, 10)).toBe('2022-12-15');
    expect(r.habilidades[0]?.nivel).toBe('avanzado');
    expect(r.idiomas[0]?.nivel).toBe('C1');
  });

  it('usa email placeholder cuando el campo email viene vacío o inválido', () => {
    const r = DatosExtraidosCVCodec.fromJSON({
      datosPersonales: { nombreCompleto: 'Sin Email', email: 'no-es-email' },
      experiencias: [],
      educacion: [],
      habilidades: [],
      idiomas: [],
      certificaciones: [],
    });
    expect(r.datosPersonales.email.valor()).toBe('sin-email@aplyra.local');
  });

  it('rescata el email cuando viene embebido en otro texto', () => {
    const r = DatosExtraidosCVCodec.fromJSON({
      datosPersonales: { nombreCompleto: 'X', email: 'contacto: foo@bar.com please' },
      experiencias: [],
      educacion: [],
      habilidades: [],
      idiomas: [],
      certificaciones: [],
    });
    expect(r.datosPersonales.email.valor()).toBe('foo@bar.com');
  });

  it('cae a "intermedio" cuando el nivel de habilidad es inválido', () => {
    const r = DatosExtraidosCVCodec.fromJSON({
      datosPersonales: { nombreCompleto: 'XX', email: 'x@y.com' },
      experiencias: [],
      educacion: [],
      habilidades: [{ nombre: 'React', nivel: 'pro' }],
      idiomas: [],
      certificaciones: [],
    });
    expect(r.habilidades[0]?.nivel).toBe('intermedio');
  });

  it('cae a "B2" cuando el nivel de idioma es inválido', () => {
    const r = DatosExtraidosCVCodec.fromJSON({
      datosPersonales: { nombreCompleto: 'XX', email: 'x@y.com' },
      experiencias: [],
      educacion: [],
      habilidades: [],
      idiomas: [{ nombre: 'Inglés', nivel: 'fluido' }],
      certificaciones: [],
    });
    expect(r.idiomas[0]?.nivel).toBe('B2');
  });

  it('descarta habilidades, idiomas y certificaciones sin nombre', () => {
    const r = DatosExtraidosCVCodec.fromJSON({
      datosPersonales: { nombreCompleto: 'XX', email: 'x@y.com' },
      experiencias: [],
      educacion: [],
      habilidades: [
        { nombre: '', nivel: 'avanzado' },
        { nombre: 'Go', nivel: 'experto' },
      ],
      idiomas: [{ nombre: '   ', nivel: 'C2' }],
      certificaciones: [{ nombre: '', emisor: 'X', fecha: '2020-01-01' }],
    });
    expect(r.habilidades).toHaveLength(1);
    expect(r.idiomas).toHaveLength(0);
    expect(r.certificaciones).toHaveLength(0);
  });

  it('usa "ahora" cuando la fecha de inicio es inválida o no viene', () => {
    const ahora = new Date('2025-03-15T00:00:00Z');
    const r = DatosExtraidosCVCodec.fromJSON(
      {
        datosPersonales: { nombreCompleto: 'XX', email: 'x@y.com' },
        experiencias: [
          { empresa: 'A', puesto: 'B', fechaInicio: 'no-es-fecha', fechaFin: null, logros: [] },
        ],
        educacion: [],
        habilidades: [],
        idiomas: [],
        certificaciones: [],
      },
      ahora,
    );
    expect(r.experiencias[0]?.fechaInicio.toISOString()).toBe(ahora.toISOString());
    expect(r.experiencias[0]?.fechaFin).toBeNull();
  });

  it('tolera input parcial sin lanzar', () => {
    expect(() => DatosExtraidosCVCodec.fromJSON({})).not.toThrow();
    const r = DatosExtraidosCVCodec.fromJSON({});
    expect(r.experiencias).toEqual([]);
    expect(r.educacion).toEqual([]);
    expect(r.datosPersonales.email.valor()).toBe('sin-email@aplyra.local');
  });

  it('tolera input null', () => {
    expect(() => DatosExtraidosCVCodec.fromJSON(null)).not.toThrow();
  });

  it('cae al nombre por defecto si el nombre extraído es muy corto', () => {
    const r = DatosExtraidosCVCodec.fromJSON({
      datosPersonales: { nombreCompleto: 'X', email: 'x@y.com' },
      experiencias: [],
      educacion: [],
      habilidades: [],
      idiomas: [],
      certificaciones: [],
    });
    expect(r.datosPersonales.nombreCompleto).toBe('Nombre Completo');
  });
});
