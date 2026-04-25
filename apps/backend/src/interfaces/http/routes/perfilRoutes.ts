import { PerfilController } from '../controllers/PerfilController.js';
import { crearAuthMiddleware } from '../middlewares/authMiddleware.js';
import type { FastifyInstance, FastifyPluginOptions } from 'fastify';
import type { Container } from '../../../shared/container.js';

export async function perfilRoutes(
  app: FastifyInstance,
  opts: FastifyPluginOptions & { container: Container },
): Promise<void> {
  const controller = new PerfilController(opts.container);
  app.addHook('preHandler', crearAuthMiddleware(opts.container.tokens));

  app.get('/perfil', controller.obtener);
  app.put('/perfil', controller.guardar);
  app.post('/perfil/import', controller.importar);
}
