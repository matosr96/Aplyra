import { Email } from '../../../../domain/value-objects/Email.js';
import {
  Certificacion,
  ContenidoCV,
  DatosPersonales,
  Educacion,
  Experiencia,
  Habilidad,
  Idioma,
} from '../../../../domain/value-objects/index.js';
import type { NivelHabilidad, NivelIdioma } from '../../../../domain/value-objects/index.js';

export interface DatosPersonalesDoc {
  nombreCompleto: string;
  email: string;
  telefono: string | null;
  ubicacion: string | null;
  linkedin: string | null;
  github: string | null;
  portfolio: string | null;
}

export interface ExperienciaDoc {
  empresa: string;
  puesto: string;
  fechaInicio: Date;
  fechaFin: Date | null;
  logros: string[];
}

export interface EducacionDoc {
  institucion: string;
  titulo: string;
  fechaInicio: Date;
  fechaFin: Date | null;
}

export interface HabilidadDoc {
  nombre: string;
  nivel: NivelHabilidad;
}

export interface IdiomaDoc {
  nombre: string;
  nivel: NivelIdioma;
}

export interface CertificacionDoc {
  nombre: string;
  emisor: string;
  fecha: Date;
}

export interface ContenidoCVDoc {
  datosPersonales: DatosPersonalesDoc;
  experiencias: ExperienciaDoc[];
  educacion: EducacionDoc[];
  habilidades: HabilidadDoc[];
  idiomas: IdiomaDoc[];
  certificaciones: CertificacionDoc[];
}

function datosPersonalesToDoc(dp: DatosPersonales): DatosPersonalesDoc {
  return {
    nombreCompleto: dp.nombreCompleto,
    email: dp.email.valor(),
    telefono: dp.telefono,
    ubicacion: dp.ubicacion,
    linkedin: dp.linkedin,
    github: dp.github,
    portfolio: dp.portfolio,
  };
}

function datosPersonalesToDomain(d: DatosPersonalesDoc): DatosPersonales {
  return DatosPersonales.crear({
    nombreCompleto: d.nombreCompleto,
    email: Email.crear(d.email),
    telefono: d.telefono,
    ubicacion: d.ubicacion,
    linkedin: d.linkedin,
    github: d.github,
    portfolio: d.portfolio,
  });
}

export const ContenidoCVMapper = {
  toDocument(c: ContenidoCV): ContenidoCVDoc {
    return {
      datosPersonales: datosPersonalesToDoc(c.datosPersonales),
      experiencias: c.experiencias.map((e) => ({
        empresa: e.empresa,
        puesto: e.puesto,
        fechaInicio: e.fechaInicio,
        fechaFin: e.fechaFin,
        logros: [...e.logros],
      })),
      educacion: c.educacion.map((e) => ({
        institucion: e.institucion,
        titulo: e.titulo,
        fechaInicio: e.fechaInicio,
        fechaFin: e.fechaFin,
      })),
      habilidades: c.habilidades.map((h) => ({ nombre: h.nombre, nivel: h.nivel })),
      idiomas: c.idiomas.map((i) => ({ nombre: i.nombre, nivel: i.nivel })),
      certificaciones: c.certificaciones.map((cert) => ({
        nombre: cert.nombre,
        emisor: cert.emisor,
        fecha: cert.fecha,
      })),
    };
  },

  toDomain(doc: ContenidoCVDoc): ContenidoCV {
    return ContenidoCV.crear({
      datosPersonales: datosPersonalesToDomain(doc.datosPersonales),
      experiencias: doc.experiencias.map((e) =>
        Experiencia.crear({
          empresa: e.empresa,
          puesto: e.puesto,
          fechaInicio: e.fechaInicio,
          fechaFin: e.fechaFin,
          logros: e.logros,
        }),
      ),
      educacion: doc.educacion.map((e) =>
        Educacion.crear({
          institucion: e.institucion,
          titulo: e.titulo,
          fechaInicio: e.fechaInicio,
          fechaFin: e.fechaFin,
        }),
      ),
      habilidades: doc.habilidades.map((h) => Habilidad.crear(h.nombre, h.nivel)),
      idiomas: doc.idiomas.map((i) => Idioma.crear(i.nombre, i.nivel)),
      certificaciones: doc.certificaciones.map((c) =>
        Certificacion.crear({ nombre: c.nombre, emisor: c.emisor, fecha: c.fecha }),
      ),
    });
  },
};
