import Fastify, { type FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import multipart from '@fastify/multipart';
import { authRoutes } from './routes/authRoutes.js';
import { ofertaRoutes } from './routes/ofertaRoutes.js';
import { optimizacionRoutes } from './routes/optimizacionRoutes.js';
import { perfilRoutes } from './routes/perfilRoutes.js';
import { registrarErrorHandler } from './middlewares/errorHandler.js';
import { crearContainerProductivo, type Container } from '../../shared/container.js';
import { loadEnv, type Env } from '../../shared/config/env.js';

export interface BuildAppOptions {
  container: Container;
  env: Env;
}

export async function buildApp({ container, env }: BuildAppOptions): Promise<FastifyInstance> {
  const app = Fastify({ logger: env.NODE_ENV !== 'test' });

  await app.register(cors, { origin: env.CORS_ORIGIN, credentials: true });
  await app.register(multipart, {
    limits: { fileSize: env.MAX_UPLOAD_SIZE_MB * 1024 * 1024 },
  });

  registrarErrorHandler(app);

  app.get(`${env.API_PREFIX}/health`, async () => ({
    status: 'ok',
    service: 'aplyra-backend',
    timestamp: new Date().toISOString(),
  }));

  await app.register(authRoutes, { prefix: env.API_PREFIX, container });
  await app.register(perfilRoutes, { prefix: env.API_PREFIX, container });
  await app.register(ofertaRoutes, { prefix: env.API_PREFIX, container });
  await app.register(optimizacionRoutes, { prefix: env.API_PREFIX, container });

  return app;
}

async function start(): Promise<void> {
  const env = loadEnv();
  const container = await crearContainerProductivo(env);
  const app = await buildApp({ container, env });

  const cerrarLimpio = async (): Promise<void> => {
    await app.close();
    await container.cerrar();
  };

  process.once('SIGINT', () => void cerrarLimpio().finally(() => process.exit(0)));
  process.once('SIGTERM', () => void cerrarLimpio().finally(() => process.exit(0)));

  try {
    await app.listen({ port: env.PORT, host: '0.0.0.0' });
  } catch (err) {
    app.log.error(err);
    await cerrarLimpio();
    process.exit(1);
  }
}

const isDirectRun = import.meta.url === `file://${process.argv[1]}`;
if (isDirectRun) {
  void start();
}
