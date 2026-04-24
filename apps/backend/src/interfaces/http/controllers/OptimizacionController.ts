import { analizarSchema, generarSchema } from '../schemas/curriculumSchemas.js';
import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Container } from '../../../shared/container.js';

export class OptimizacionController {
  constructor(private readonly container: Container) {}

  analizar = async (req: FastifyRequest, reply: FastifyReply): Promise<void> => {
    const body = analizarSchema.parse(req.body);
    const out = await this.container.analizarMatch.ejecutar({
      usuarioId: req.usuarioId!,
      curriculumId: body.curriculumId,
      ofertaId: body.ofertaId,
    });
    reply.send(out);
  };

  generar = async (req: FastifyRequest, reply: FastifyReply): Promise<void> => {
    const body = generarSchema.parse(req.body);
    const out = await this.container.generarCurriculumOptimizado.ejecutar({
      usuarioId: req.usuarioId!,
      curriculumId: body.curriculumId,
      ofertaId: body.ofertaId,
      ...(body.idioma && { idioma: body.idioma }),
    });
    reply.code(201).send(out);
  };

  historial = async (req: FastifyRequest, reply: FastifyReply): Promise<void> => {
    const out = await this.container.listarHistorial.ejecutar({ usuarioId: req.usuarioId! });
    reply.send(out);
  };

  detalle = async (
    req: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ): Promise<void> => {
    const cv = await this.container.obtenerCurriculumOptimizado.ejecutar({
      usuarioId: req.usuarioId!,
      curriculumOptimizadoId: req.params.id,
    });
    reply.send({
      id: cv.id.valor(),
      curriculumOrigenId: cv.curriculumOrigenId.valor(),
      ofertaId: cv.ofertaId.valor(),
      scoreOriginal: cv.scoreOriginal.valor(),
      scoreOptimizado: cv.scoreOptimizado.valor(),
      mejoraPct: cv.obtenerMejoraPct(),
      version: cv.version,
      fechaGeneracion: cv.fechaGeneracion.toISOString(),
    });
  };

  descargarPDF = async (
    req: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ): Promise<void> => {
    const buffer = await this.container.descargarCurriculumPDF.ejecutar({
      usuarioId: req.usuarioId!,
      curriculumOptimizadoId: req.params.id,
    });
    reply
      .header('Content-Type', 'application/pdf')
      .header('Content-Disposition', `attachment; filename="cv-${req.params.id}.pdf"`)
      .send(buffer);
  };

  limiteUso = async (req: FastifyRequest, reply: FastifyReply): Promise<void> => {
    const out = await this.container.consultarLimiteUso.ejecutar({ usuarioId: req.usuarioId! });
    reply.send(out);
  };
}
