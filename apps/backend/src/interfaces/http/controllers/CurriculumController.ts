import { aCrearCurriculumInput } from '../dto/mappers.js';
import {
  crearCurriculumManualSchema,
  subirCurriculumSchema,
} from '../schemas/curriculumSchemas.js';
import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Container } from '../../../shared/container.js';

export class CurriculumController {
  constructor(private readonly container: Container) {}

  crearManual = async (req: FastifyRequest, reply: FastifyReply): Promise<void> => {
    const datos = aCrearCurriculumInput(crearCurriculumManualSchema.parse(req.body));
    const out = await this.container.crearCurriculumManual.ejecutar({
      usuarioId: req.usuarioId!,
      datos,
    });
    reply.code(201).send(out);
  };

  subir = async (req: FastifyRequest, reply: FastifyReply): Promise<void> => {
    const data = await req.file();
    if (!data) {
      reply
        .code(400)
        .send({ error: { codigo: 'ARCHIVO_REQUERIDO', mensaje: 'Se requiere un archivo.' } });
      return;
    }
    const tituloField = data.fields['titulo'];
    const titulo =
      tituloField && 'value' in tituloField && typeof tituloField.value === 'string'
        ? tituloField.value
        : '';
    const { titulo: tituloValidado } = subirCurriculumSchema.parse({ titulo });
    const buffer = await data.toBuffer();
    const out = await this.container.subirCurriculum.ejecutar({
      usuarioId: req.usuarioId!,
      titulo: tituloValidado,
      archivo: { contenido: buffer, mimeType: data.mimetype, nombreOriginal: data.filename },
    });
    reply.code(201).send(out);
  };

  listar = async (req: FastifyRequest, reply: FastifyReply): Promise<void> => {
    const out = await this.container.listarCurriculums.ejecutar({ usuarioId: req.usuarioId! });
    reply.send(out);
  };

  detalle = async (
    req: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ): Promise<void> => {
    const cv = await this.container.obtenerCurriculum.ejecutar({
      usuarioId: req.usuarioId!,
      curriculumId: req.params.id,
    });
    reply.send({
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
    });
  };

  eliminar = async (
    req: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ): Promise<void> => {
    await this.container.eliminarCurriculum.ejecutar({
      usuarioId: req.usuarioId!,
      curriculumId: req.params.id,
    });
    reply.code(204).send();
  };
}
