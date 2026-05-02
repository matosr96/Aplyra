import { buildApp } from '@interfaces/http/server.js';
import { crearContainer, type Container, type ContainerDeps } from '@shared/container.js';
import {
  InMemoryCurriculumOptimizadoRepository,
  InMemoryCurriculumRepository,
  InMemoryOfertaTrabajoRepository,
  InMemoryUsuarioRepository,
} from '@infrastructure/persistence/in-memory/index.js';
import { CVParserFacade } from '@infrastructure/parsers/CVParserFacade.js';
import { PDFCVParser } from '@infrastructure/parsers/PDFCVParser.js';
import { DOCXCVParser } from '@infrastructure/parsers/DOCXCVParser.js';
import { FakePasswordHasher } from '../integration/_fakes/FakePasswordHasher.js';
import { FakeTokenGenerator } from '../integration/_fakes/FakeTokenGenerator.js';
import { FakePDFGenerator } from '../integration/_fakes/FakePDFGenerator.js';
import { FakeAIProvider } from '../integration/_fakes/FakeAIProvider.js';
import { ContenidoCV, Experiencia } from '@domain/value-objects/index.js';
import type { Env } from '@shared/config/env.js';
import type { FastifyInstance } from 'fastify';

export interface E2EFixture {
  app: FastifyInstance;
  container: Container;
  ai: FakeAIProvider;
  cerrar(): Promise<void>;
}

const envBase: Env = {
  NODE_ENV: 'test',
  PORT: 0,
  API_PREFIX: '/api/v1',
  MONGODB_URI: 'mongodb://localhost:27017/aplyra_e2e',
  MONGODB_DB_NAME: 'aplyra_e2e',
  JWT_SECRET: 'test-secret-for-e2e-1234567890abcd',
  JWT_EXPIRES_IN: '1h',
  OPENAI_MODEL: 'gpt-4o-mini',
  GEMINI_MODEL: 'gemini-2.5-flash',
  AI_PROVIDER: 'openai',
  CORS_ORIGIN: 'http://localhost:4200',
  RATE_LIMIT_MAX: 100,
  RATE_LIMIT_WINDOW: 60_000,
  MAX_UPLOAD_SIZE_MB: 5,
  OPTIMIZACIONES_MENSUALES_FREE: 1,
};

export async function montarE2E(overrides: Partial<ContainerDeps> = {}): Promise<E2EFixture> {
  const ai = new FakeAIProvider((input) =>
    ContenidoCV.crear({
      ...input.curriculumOriginal,
      habilidades: [...input.curriculumOriginal.habilidades],
      experiencias: input.curriculumOriginal.experiencias.map((e) =>
        Experiencia.crear({
          empresa: e.empresa,
          puesto: e.puesto,
          fechaInicio: e.fechaInicio,
          fechaFin: e.fechaFin,
          logros: input.keywordsObjetivo.map((k) => `Implementé ${k} reformulando logro original`),
        }),
      ),
      educacion: [...input.curriculumOriginal.educacion],
      idiomas: [...input.curriculumOriginal.idiomas],
      certificaciones: [...input.curriculumOriginal.certificaciones],
    }),
  );

  const container = crearContainer({
    usuarios: new InMemoryUsuarioRepository(),
    curriculums: new InMemoryCurriculumRepository(),
    ofertas: new InMemoryOfertaTrabajoRepository(),
    optimizados: new InMemoryCurriculumOptimizadoRepository(),
    hasher: new FakePasswordHasher(),
    tokens: new FakeTokenGenerator(),
    parser: new CVParserFacade([new PDFCVParser(), new DOCXCVParser()]),
    ai,
    pdf: new FakePDFGenerator(),
    ...overrides,
  });

  const app = await buildApp({ container, env: envBase });

  return {
    app,
    container,
    ai,
    cerrar: async () => {
      await app.close();
    },
  };
}
