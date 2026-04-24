import Fastify from 'fastify';
import { loadEnv } from '@shared/config/env.js';

export async function buildServer() {
  const env = loadEnv();
  const app = Fastify({ logger: true });

  app.get(`${env.API_PREFIX}/health`, async () => ({
    status: 'ok',
    service: 'aplyra-backend',
    timestamp: new Date().toISOString(),
  }));

  return { app, env };
}

async function start() {
  const { app, env } = await buildServer();
  try {
    await app.listen({ port: env.PORT, host: '0.0.0.0' });
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

const isDirectRun = import.meta.url === `file://${process.argv[1]}`;
if (isDirectRun) {
  void start();
}
