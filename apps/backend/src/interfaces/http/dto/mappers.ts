import { Email } from '../../../domain/value-objects/Email.js';
import {
  Certificacion,
  DatosPersonales,
  Educacion,
  Experiencia,
  Habilidad,
  Idioma,
} from '../../../domain/value-objects/index.js';
import type { CrearCurriculumInput } from '../../../domain/entities/Curriculum.js';
import type { CrearCurriculumManualBody } from '../schemas/curriculumSchemas.js';

export function aCrearCurriculumInput(body: CrearCurriculumManualBody): CrearCurriculumInput {
  const dp = body.datosPersonales;
  return {
    titulo: body.titulo,
    datosPersonales: DatosPersonales.crear({
      nombreCompleto: dp.nombreCompleto,
      email: Email.crear(dp.email),
      telefono: dp.telefono ?? null,
      ubicacion: dp.ubicacion ?? null,
      linkedin: dp.linkedin ?? null,
      github: dp.github ?? null,
      portfolio: dp.portfolio ?? null,
    }),
    experiencias: body.experiencias.map((e) =>
      Experiencia.crear({
        empresa: e.empresa,
        puesto: e.puesto,
        fechaInicio: new Date(e.fechaInicio),
        fechaFin: e.fechaFin ? new Date(e.fechaFin) : null,
        logros: e.logros,
      }),
    ),
    educacion: body.educacion.map((e) =>
      Educacion.crear({
        institucion: e.institucion,
        titulo: e.titulo,
        fechaInicio: new Date(e.fechaInicio),
        fechaFin: e.fechaFin ? new Date(e.fechaFin) : null,
      }),
    ),
    habilidades: body.habilidades.map((h) => Habilidad.crear(h.nombre, h.nivel)),
    idiomas: body.idiomas.map((i) => Idioma.crear(i.nombre, i.nivel)),
    certificaciones: body.certificaciones.map((c) =>
      Certificacion.crear({ nombre: c.nombre, emisor: c.emisor, fecha: new Date(c.fecha) }),
    ),
  };
}
