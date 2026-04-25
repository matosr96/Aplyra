import { crearOfertaSchema } from '../schemas/optimizacionSchemas.js';
import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Container } from '../../../shared/container.js';

export class OfertaController {
  constructor(private readonly container: Container) {}

  crear = async (req: FastifyRequest, reply: FastifyReply): Promise<void> => {
    const body = crearOfertaSchema.parse(req.body);
    const out = await this.container.crearOferta.ejecutar({
      usuarioId: req.usuarioId!,
      titulo: body.titulo,
      empresa: body.empresa ?? null,
      descripcion: body.descripcion,
    });
    reply.code(201).send(out);
  };

  listar = async (req: FastifyRequest, reply: FastifyReply): Promise<void> => {
    const out = await this.container.listarOfertas.ejecutar({ usuarioId: req.usuarioId! });
    reply.send(out);
  };
}
