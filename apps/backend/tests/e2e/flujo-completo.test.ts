import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { montarE2E, type E2EFixture } from './_helpers.js';

const password = 'ClaveSegura1';

const cvBody = {
  titulo: 'CV Backend Senior',
  datosPersonales: {
    nombreCompleto: 'Edgar Matos',
    email: 'matos@example.com',
    telefono: '+57 300 0000000',
    ubicacion: 'Cartagena',
    linkedin: null,
    github: null,
    portfolio: null,
  },
  experiencias: [
    {
      empresa: 'Acme',
      puesto: 'Backend Engineer',
      fechaInicio: '2022-01-01T00:00:00.000Z',
      fechaFin: null,
      logros: ['Optimicé queries 40%'],
    },
  ],
  educacion: [
    {
      institucion: 'Universidad de Cartagena',
      titulo: 'Ingeniería de Sistemas',
      fechaInicio: '2014-01-01T00:00:00.000Z',
      fechaFin: '2019-01-01T00:00:00.000Z',
    },
  ],
  habilidades: [
    { nombre: 'TypeScript', nivel: 'avanzado' },
    { nombre: 'Fastify', nivel: 'intermedio' },
    { nombre: 'MongoDB', nivel: 'avanzado' },
  ],
  idiomas: [{ nombre: 'Inglés', nivel: 'B2' }],
  certificaciones: [],
};

const ofertaBody = {
  titulo: 'Backend Senior',
  empresa: 'Acme',
  descripcion: `typescript fastify mongodb${' el la de '.repeat(50)}`,
};

describe('E2E — flujo completo (registro → CV → oferta → optimización → PDF)', () => {
  let fx: E2EFixture;

  beforeEach(async () => {
    fx = await montarE2E();
  });

  afterEach(async () => {
    await fx.cerrar();
  });

  it('ejecuta el golden path con respuestas y status correctos', async () => {
    const reg = await fx.app.inject({
      method: 'POST',
      url: '/api/v1/auth/register',
      payload: { email: 'matos@example.com', nombre: 'Edgar Matos', password },
    });
    expect(reg.statusCode).toBe(201);

    const login = await fx.app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      payload: { email: 'matos@example.com', password },
    });
    expect(login.statusCode).toBe(200);
    const { token } = login.json() as { token: string };
    const auth = { authorization: `Bearer ${token}` };

    const me = await fx.app.inject({ method: 'GET', url: '/api/v1/auth/me', headers: auth });
    expect(me.statusCode).toBe(200);
    expect((me.json() as { email: string }).email).toBe('matos@example.com');

    const cv = await fx.app.inject({
      method: 'POST',
      url: '/api/v1/curriculums',
      headers: auth,
      payload: cvBody,
    });
    expect(cv.statusCode).toBe(201);
    const { curriculumId } = cv.json() as { curriculumId: string };

    const lista = await fx.app.inject({
      method: 'GET',
      url: '/api/v1/curriculums',
      headers: auth,
    });
    expect(lista.statusCode).toBe(200);
    expect((lista.json() as unknown[]).length).toBe(1);

    const oferta = await fx.app.inject({
      method: 'POST',
      url: '/api/v1/ofertas',
      headers: auth,
      payload: ofertaBody,
    });
    expect(oferta.statusCode).toBe(201);
    const { ofertaId } = oferta.json() as { ofertaId: string };

    const analizar = await fx.app.inject({
      method: 'POST',
      url: '/api/v1/optimizar/analizar',
      headers: auth,
      payload: { curriculumId, ofertaId },
    });
    expect(analizar.statusCode).toBe(200);
    const analisis = analizar.json() as { score: number; keywordsEncontradas: string[] };
    expect(analisis.score).toBeGreaterThan(0);
    expect(analisis.keywordsEncontradas).toContain('typescript');

    const generar = await fx.app.inject({
      method: 'POST',
      url: '/api/v1/optimizar/generar',
      headers: auth,
      payload: { curriculumId, ofertaId },
    });
    expect(generar.statusCode).toBe(201);
    const { curriculumOptimizadoId, scoreOptimizado, scoreOriginal } = generar.json() as {
      curriculumOptimizadoId: string;
      scoreOptimizado: number;
      scoreOriginal: number;
    };
    expect(scoreOptimizado).toBeGreaterThanOrEqual(scoreOriginal);

    const pdf = await fx.app.inject({
      method: 'GET',
      url: `/api/v1/optimizar/${curriculumOptimizadoId}/pdf`,
      headers: auth,
    });
    expect(pdf.statusCode).toBe(200);
    expect(pdf.headers['content-type']).toBe('application/pdf');
    expect(pdf.rawPayload.toString('utf-8')).toMatch(/^PDF:/);

    const limite = await fx.app.inject({
      method: 'GET',
      url: '/api/v1/usuarios/limite-uso',
      headers: auth,
    });
    expect(limite.statusCode).toBe(200);
    expect(limite.json()).toEqual({ usosMesActual: 1, limiteMensual: 1, puedeGenerar: false });
  });

  it('rechaza llamadas autenticadas sin token con 401', async () => {
    const r = await fx.app.inject({ method: 'GET', url: '/api/v1/curriculums' });
    expect(r.statusCode).toBe(401);
  });

  it('rechaza payload inválido con 400 (zod)', async () => {
    const r = await fx.app.inject({
      method: 'POST',
      url: '/api/v1/auth/register',
      payload: { email: 'no-es-email', nombre: 'X', password: 'corta' },
    });
    expect(r.statusCode).toBe(400);
  });

  it('rechaza email ya registrado con 409', async () => {
    await fx.app.inject({
      method: 'POST',
      url: '/api/v1/auth/register',
      payload: { email: 'a@b.com', nombre: 'Alice', password },
    });
    const r = await fx.app.inject({
      method: 'POST',
      url: '/api/v1/auth/register',
      payload: { email: 'a@b.com', nombre: 'Bob', password },
    });
    expect(r.statusCode).toBe(409);
  });

  it('rechaza login con credenciales inválidas con 401', async () => {
    await fx.app.inject({
      method: 'POST',
      url: '/api/v1/auth/register',
      payload: { email: 'a@b.com', nombre: 'Alice', password },
    });
    const r = await fx.app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      payload: { email: 'a@b.com', password: 'OtraClave1' },
    });
    expect(r.statusCode).toBe(401);
  });

  it('rechaza segunda generación si excede el límite mensual con 403', async () => {
    await fx.app.inject({
      method: 'POST',
      url: '/api/v1/auth/register',
      payload: { email: 'a@b.com', nombre: 'Alice', password },
    });
    const login = await fx.app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      payload: { email: 'a@b.com', password },
    });
    const auth = { authorization: `Bearer ${(login.json() as { token: string }).token}` };

    const cv = await fx.app.inject({
      method: 'POST',
      url: '/api/v1/curriculums',
      headers: auth,
      payload: cvBody,
    });
    const oferta = await fx.app.inject({
      method: 'POST',
      url: '/api/v1/ofertas',
      headers: auth,
      payload: ofertaBody,
    });
    const ids = {
      curriculumId: (cv.json() as { curriculumId: string }).curriculumId,
      ofertaId: (oferta.json() as { ofertaId: string }).ofertaId,
    };

    await fx.app.inject({
      method: 'POST',
      url: '/api/v1/optimizar/generar',
      headers: auth,
      payload: ids,
    });
    const segunda = await fx.app.inject({
      method: 'POST',
      url: '/api/v1/optimizar/generar',
      headers: auth,
      payload: ids,
    });
    expect(segunda.statusCode).toBe(403);
  });
});
