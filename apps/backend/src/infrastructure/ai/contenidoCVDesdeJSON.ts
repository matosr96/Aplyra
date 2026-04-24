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
  if ((NIVELES_HABILIDAD as readonly string[]).includes(nivel)) {
    return nivel as NivelHabilidad;
  }
  return 'intermedio';
}

function nivelIdiomaValido(nivel: string): NivelIdioma {
  if ((NIVELES_IDIOMA as readonly string[]).includes(nivel)) {
    return nivel as NivelIdioma;
  }
  return 'B2';
}

export function contenidoCVDesdeJSON(json: unknown): ContenidoCV {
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
}
