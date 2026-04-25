import { aCrearCurriculumInput } from '../dto/perfilMappers.js';
import { presentarCurriculum } from '../presenters/curriculumPresenter.js';
import { guardarPerfilSchema } from '../schemas/perfilSchemas.js';
import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Container } from '../../../shared/container.js';

export class PerfilController {
  constructor(private readonly container: Container) {}

  obtener = async (req: FastifyRequest, reply: FastifyReply): Promise<void> => {
    const cv = await this.container.obtenerPerfil.ejecutar({ usuarioId: req.usuarioId! });
    if (!cv) {
      reply.code(404).send({
        error: { codigo: 'PERFIL_NO_ENCONTRADO', mensaje: 'Aún no has completado tu perfil.' },
      });
      return;
    }
    reply.send(presentarCurriculum(cv));
  };

  guardar = async (req: FastifyRequest, reply: FastifyReply): Promise<void> => {
    const body = guardarPerfilSchema.parse(req.body);
    const datos = aCrearCurriculumInput(body);
    const out = await this.container.guardarPerfil.ejecutar({
      usuarioId: req.usuarioId!,
      datos,
    });
    reply.code(out.creadoAhora ? 201 : 200).send(out);
  };

  importar = async (req: FastifyRequest, reply: FastifyReply): Promise<void> => {
    const data = await req.file();
    if (!data) {
      reply
        .code(400)
        .send({ error: { codigo: 'ARCHIVO_REQUERIDO', mensaje: 'Se requiere un archivo.' } });
      return;
    }
    const buffer = await data.toBuffer();
    const datos = await this.container.importarCVDesdeArchivo.ejecutar({
      archivo: { contenido: buffer, mimeType: data.mimetype, nombreOriginal: data.filename },
    });
    // Devolver shape JSON-friendly del CV extraído (mismo formato del body de guardarPerfil)
    reply.send({
      datosPersonales: {
        nombreCompleto: datos.datosPersonales.nombreCompleto,
        email: datos.datosPersonales.email.valor(),
        telefono: datos.datosPersonales.telefono,
        ubicacion: datos.datosPersonales.ubicacion,
        linkedin: datos.datosPersonales.linkedin,
        github: datos.datosPersonales.github,
        portfolio: datos.datosPersonales.portfolio,
      },
      experiencias: datos.experiencias.map((e) => ({
        empresa: e.empresa,
        puesto: e.puesto,
        fechaInicio: e.fechaInicio.toISOString(),
        fechaFin: e.fechaFin?.toISOString() ?? null,
        logros: [...e.logros],
      })),
      educacion: datos.educacion.map((e) => ({
        institucion: e.institucion,
        titulo: e.titulo,
        fechaInicio: e.fechaInicio.toISOString(),
        fechaFin: e.fechaFin?.toISOString() ?? null,
      })),
      habilidades: datos.habilidades.map((h) => ({ nombre: h.nombre, nivel: h.nivel })),
      idiomas: datos.idiomas.map((i) => ({ nombre: i.nombre, nivel: i.nivel })),
      certificaciones: datos.certificaciones.map((c) => ({
        nombre: c.nombre,
        emisor: c.emisor,
        fecha: c.fecha.toISOString(),
      })),
    });
  };
}
