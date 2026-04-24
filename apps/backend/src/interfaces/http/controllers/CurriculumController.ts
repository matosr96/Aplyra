import { aCrearCurriculumInput } from '../dto/mappers.js';
import { presentarCurriculum } from '../presenters/curriculumPresenter.js';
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
    reply.send(presentarCurriculum(cv));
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
