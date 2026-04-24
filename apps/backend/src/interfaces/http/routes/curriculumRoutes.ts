import { CurriculumController } from '../controllers/CurriculumController.js';
import { OfertaController } from '../controllers/OfertaController.js';
import { crearAuthMiddleware } from '../middlewares/authMiddleware.js';
import type { FastifyInstance, FastifyPluginOptions } from 'fastify';
import type { Container } from '../../../shared/container.js';

export async function curriculumRoutes(
  app: FastifyInstance,
  opts: FastifyPluginOptions & { container: Container },
): Promise<void> {
  const cv = new CurriculumController(opts.container);
  const oferta = new OfertaController(opts.container);
  const autenticar = crearAuthMiddleware(opts.container.tokens);

  app.addHook('preHandler', autenticar);

  app.post('/curriculums', cv.crearManual);
  app.post('/curriculums/upload', cv.subir);
  app.get('/curriculums', cv.listar);
  app.get<{ Params: { id: string } }>('/curriculums/:id', cv.detalle);
  app.delete<{ Params: { id: string } }>('/curriculums/:id', cv.eliminar);

  app.post('/ofertas', oferta.crear);
  app.get('/ofertas', oferta.listar);
}
