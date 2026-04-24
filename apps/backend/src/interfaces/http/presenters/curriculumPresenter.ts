import type { Curriculum } from '../../../domain/entities/Curriculum.js';

export function presentarCurriculum(cv: Curriculum): unknown {
  return {
    id: cv.id.valor(),
    usuarioId: cv.usuarioId.valor(),
    titulo: cv.titulo,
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
    fechaCreacion: cv.fechaCreacion.toISOString(),
    fechaUltimaActualizacion: cv.fechaUltimaActualizacion.toISOString(),
  };
}
