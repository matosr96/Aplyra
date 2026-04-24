import { AuthController } from '../controllers/AuthController.js';
import { crearAuthMiddleware } from '../middlewares/authMiddleware.js';
import type { FastifyInstance, FastifyPluginOptions } from 'fastify';
import type { Container } from '../../../shared/container.js';

export async function authRoutes(
  app: FastifyInstance,
  opts: FastifyPluginOptions & { container: Container },
): Promise<void> {
  const controller = new AuthController(opts.container);
  const autenticar = crearAuthMiddleware(opts.container.tokens);

  app.post('/auth/register', controller.registrar);
  app.post('/auth/login', controller.login);
  app.post('/auth/google', controller.loginGoogle);
  app.get('/auth/me', { preHandler: autenticar }, controller.yo);
}
