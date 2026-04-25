import { OfertaController } from '../controllers/OfertaController.js';
import { crearAuthMiddleware } from '../middlewares/authMiddleware.js';
import type { FastifyInstance, FastifyPluginOptions } from 'fastify';
import type { Container } from '../../../shared/container.js';

export async function ofertaRoutes(
  app: FastifyInstance,
  opts: FastifyPluginOptions & { container: Container },
): Promise<void> {
  const controller = new OfertaController(opts.container);
  app.addHook('preHandler', crearAuthMiddleware(opts.container.tokens));

  app.post('/ofertas', controller.crear);
  app.get('/ofertas', controller.listar);
}
