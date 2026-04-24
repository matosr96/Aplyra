import { Email } from '../../domain/value-objects/Email.js';
import {
  Certificacion,
  ContenidoCV,
  DatosPersonales,
  Educacion,
  Experiencia,
  Habilidad,
  Idioma,
  NIVELES_HABILIDAD,
  NIVELES_IDIOMA,
} from '../../domain/value-objects/index.js';
import type { NivelHabilidad, NivelIdioma } from '../../domain/value-objects/index.js';

interface JsonCV {
  datosPersonales: {
    nombreCompleto: string;
    email: string;
    telefono?: string | null;
    ubicacion?: string | null;
    linkedin?: string | null;
    github?: string | null;
    portfolio?: string | null;
  };
  experiencias: Array<{
    empresa: string;
    puesto: string;
    fechaInicio: string;
    fechaFin: string | null;
    logros: string[];
  }>;
  educacion: Array<{
    institucion: string;
    titulo: string;
    fechaInicio: string;
    fechaFin: string | null;
  }>;
  habilidades: Array<{ nombre: string; nivel: string }>;
  idiomas: Array<{ nombre: string; nivel: string }>;
  certificaciones: Array<{ nombre: string; emisor: string; fecha: string }>;
}

function nivelHabilidadValido(nivel: string): NivelHabilidad {
  return (NIVELES_HABILIDAD as readonly string[]).includes(nivel)
    ? (nivel as NivelHabilidad)
    : 'intermedio';
}

function nivelIdiomaValido(nivel: string): NivelIdioma {
  return (NIVELES_IDIOMA as readonly string[]).includes(nivel) ? (nivel as NivelIdioma) : 'B2';
}

export const ContenidoCVCodec = {
  toJSON(cv: ContenidoCV): unknown {
    return {
      datosPersonales: {
        nombreCompleto: cv.datosPersonales.nombreCompleto,
        email: cv.datosPersonales.email.valor(),
        telefono: cv.datosPersonales.telefono,
        ubicacion: cv.datosPersonales.ubicacion,
        linkedin: cv.datosPersonales.linkedin,
        github: cv.datosPersonales.github,
        portfolio: cv.datosPersonales.portfolio,
      },
      experiencias: cv.experiencias.map((e) => ({
        empresa: e.empresa,
        puesto: e.puesto,
        fechaInicio: e.fechaInicio.toISOString(),
        fechaFin: e.fechaFin?.toISOString() ?? null,
        logros: [...e.logros],
      })),
      educacion: cv.educacion.map((e) => ({
        institucion: e.institucion,
        titulo: e.titulo,
        fechaInicio: e.fechaInicio.toISOString(),
        fechaFin: e.fechaFin?.toISOString() ?? null,
      })),
      habilidades: cv.habilidades.map((h) => ({ nombre: h.nombre, nivel: h.nivel })),
      idiomas: cv.idiomas.map((i) => ({ nombre: i.nombre, nivel: i.nivel })),
      certificaciones: cv.certificaciones.map((c) => ({
        nombre: c.nombre,
        emisor: c.emisor,
        fecha: c.fecha.toISOString(),
      })),
    };
  },

  fromJSON(json: unknown): ContenidoCV {
    const data = json as JsonCV;
    const dp = data.datosPersonales;
    return ContenidoCV.crear({
      datosPersonales: DatosPersonales.crear({
        nombreCompleto: dp.nombreCompleto,
        email: Email.crear(dp.email),
        telefono: dp.telefono ?? null,
        ubicacion: dp.ubicacion ?? null,
        linkedin: dp.linkedin ?? null,
        github: dp.github ?? null,
        portfolio: dp.portfolio ?? null,
      }),
      experiencias: data.experiencias.map((e) =>
        Experiencia.crear({
          empresa: e.empresa,
          puesto: e.puesto,
          fechaInicio: new Date(e.fechaInicio),
          fechaFin: e.fechaFin ? new Date(e.fechaFin) : null,
          logros: e.logros,
        }),
      ),
      educacion: data.educacion.map((e) =>
        Educacion.crear({
          institucion: e.institucion,
          titulo: e.titulo,
          fechaInicio: new Date(e.fechaInicio),
          fechaFin: e.fechaFin ? new Date(e.fechaFin) : null,
        }),
      ),
      habilidades: data.habilidades.map((h) =>
        Habilidad.crear(h.nombre, nivelHabilidadValido(h.nivel)),
      ),
      idiomas: data.idiomas.map((i) => Idioma.crear(i.nombre, nivelIdiomaValido(i.nivel))),
      certificaciones: data.certificaciones.map((c) =>
        Certificacion.crear({ nombre: c.nombre, emisor: c.emisor, fecha: new Date(c.fecha) }),
      ),
    });
  },
};
