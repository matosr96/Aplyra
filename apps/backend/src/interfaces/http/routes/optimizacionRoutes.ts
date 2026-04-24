import { OptimizacionController } from '../controllers/OptimizacionController.js';
import { crearAuthMiddleware } from '../middlewares/authMiddleware.js';
import type { FastifyInstance, FastifyPluginOptions } from 'fastify';
import type { Container } from '../../../shared/container.js';

export async function optimizacionRoutes(
  app: FastifyInstance,
  opts: FastifyPluginOptions & { container: Container },
): Promise<void> {
  const ctrl = new OptimizacionController(opts.container);
  app.addHook('preHandler', crearAuthMiddleware(opts.container.tokens));

  app.post('/optimizar/analizar', ctrl.analizar);
  app.post('/optimizar/generar', ctrl.generar);
  app.get('/optimizar/historial', ctrl.historial);
  app.get<{ Params: { id: string } }>('/optimizar/:id', ctrl.detalle);
  app.get<{ Params: { id: string } }>('/optimizar/:id/pdf', ctrl.descargarPDF);

  app.get('/usuarios/limite-uso', ctrl.limiteUso);
}
