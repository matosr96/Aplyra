import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { montarE2E, type E2EFixture } from './_helpers.js';

const password = 'ClaveSegura1';

const perfilBody = {
  titulo: 'Perfil Profesional',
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

describe('E2E — flujo completo (registro → perfil → oferta → optimización + plantilla → PDF)', () => {
  let fx: E2EFixture;

  beforeEach(async () => {
    fx = await montarE2E();
  });

  afterEach(async () => {
    await fx.cerrar();
  });

  async function autenticar(): Promise<{ authorization: string }> {
    await fx.app.inject({
      method: 'POST',
      url: '/api/v1/auth/register',
      payload: { email: 'matos@example.com', nombre: 'Edgar Matos', password },
    });
    const login = await fx.app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      payload: { email: 'matos@example.com', password },
    });
    const token = (login.json() as { token: string }).token;
    return { authorization: `Bearer ${token}` };
  }

  it('ejecuta el golden path con perfil único + plantilla en generar', async () => {
    const auth = await autenticar();

    // perfil aún no existe
    let perfil = await fx.app.inject({ method: 'GET', url: '/api/v1/perfil', headers: auth });
    expect(perfil.statusCode).toBe(404);

    // crear perfil
    const guardar = await fx.app.inject({
      method: 'PUT',
      url: '/api/v1/perfil',
      headers: auth,
      payload: perfilBody,
    });
    expect(guardar.statusCode).toBe(201);
    expect((guardar.json() as { creadoAhora: boolean }).creadoAhora).toBe(true);

    // perfil ya existe
    perfil = await fx.app.inject({ method: 'GET', url: '/api/v1/perfil', headers: auth });
    expect(perfil.statusCode).toBe(200);
    expect((perfil.json() as { titulo: string }).titulo).toBe('Perfil Profesional');

    // actualizar perfil (mismo upsert)
    const actualizar = await fx.app.inject({
      method: 'PUT',
      url: '/api/v1/perfil',
      headers: auth,
      payload: { ...perfilBody, titulo: 'Perfil v2' },
    });
    expect(actualizar.statusCode).toBe(200);
    expect((actualizar.json() as { creadoAhora: boolean }).creadoAhora).toBe(false);

    // crear oferta
    const oferta = await fx.app.inject({
      method: 'POST',
      url: '/api/v1/ofertas',
      headers: auth,
      payload: ofertaBody,
    });
    expect(oferta.statusCode).toBe(201);
    const { ofertaId } = oferta.json() as { ofertaId: string };

    // analizar (sin curriculumId, viene del perfil único)
    const analizar = await fx.app.inject({
      method: 'POST',
      url: '/api/v1/optimizar/analizar',
      headers: auth,
      payload: { ofertaId },
    });
    expect(analizar.statusCode).toBe(200);
    expect((analizar.json() as { keywordsEncontradas: string[] }).keywordsEncontradas).toContain(
      'typescript',
    );

    // generar con plantilla moderna
    const generar = await fx.app.inject({
      method: 'POST',
      url: '/api/v1/optimizar/generar',
      headers: auth,
      payload: { ofertaId, plantilla: 'moderna' },
    });
    expect(generar.statusCode).toBe(201);
    const resultado = generar.json() as {
      curriculumOptimizadoId: string;
      plantilla: string;
      scoreOptimizado: number;
      scoreOriginal: number;
    };
    expect(resultado.plantilla).toBe('moderna');
    expect(resultado.scoreOptimizado).toBeGreaterThanOrEqual(resultado.scoreOriginal);

    // descargar PDF (usa la plantilla persistida)
    const pdf = await fx.app.inject({
      method: 'GET',
      url: `/api/v1/optimizar/${resultado.curriculumOptimizadoId}/pdf`,
      headers: auth,
    });
    expect(pdf.statusCode).toBe(200);
    expect(pdf.headers['content-type']).toBe('application/pdf');

    // límite consumido
    const limite = await fx.app.inject({
      method: 'GET',
      url: '/api/v1/usuarios/limite-uso',
      headers: auth,
    });
    expect(limite.json()).toEqual({ usosMesActual: 1, limiteMensual: 1, puedeGenerar: false });
  });

  it('rechaza llamadas sin token con 401', async () => {
    const r = await fx.app.inject({ method: 'GET', url: '/api/v1/perfil' });
    expect(r.statusCode).toBe(401);
  });

  it('rechaza generar si el usuario no completó el perfil aún (404)', async () => {
    const auth = await autenticar();
    const oferta = await fx.app.inject({
      method: 'POST',
      url: '/api/v1/ofertas',
      headers: auth,
      payload: ofertaBody,
    });
    expect(oferta.statusCode).toBe(201);
    const { ofertaId } = oferta.json() as { ofertaId: string };
    const r = await fx.app.inject({
      method: 'POST',
      url: '/api/v1/optimizar/generar',
      headers: auth,
      payload: { ofertaId },
    });
    expect(r.statusCode).toBe(404);
  });

  it('rechaza plantilla inválida con 400 PLANTILLA_INVALIDA', async () => {
    const auth = await autenticar();
    await fx.app.inject({
      method: 'PUT',
      url: '/api/v1/perfil',
      headers: auth,
      payload: perfilBody,
    });
    const oferta = await fx.app.inject({
      method: 'POST',
      url: '/api/v1/ofertas',
      headers: auth,
      payload: ofertaBody,
    });
    const { ofertaId } = oferta.json() as { ofertaId: string };
    const r = await fx.app.inject({
      method: 'POST',
      url: '/api/v1/optimizar/generar',
      headers: auth,
      payload: { ofertaId, plantilla: 'minimalista' },
    });
    expect(r.statusCode).toBe(400);
    expect((r.json() as { error: { codigo: string } }).error.codigo).toBe('VALIDACION_FALLIDA');
  });

  it('respeta el límite mensual (segunda generación → 403)', async () => {
    const auth = await autenticar();
    await fx.app.inject({
      method: 'PUT',
      url: '/api/v1/perfil',
      headers: auth,
      payload: perfilBody,
    });
    const oferta = await fx.app.inject({
      method: 'POST',
      url: '/api/v1/ofertas',
      headers: auth,
      payload: ofertaBody,
    });
    const { ofertaId } = oferta.json() as { ofertaId: string };

    await fx.app.inject({
      method: 'POST',
      url: '/api/v1/optimizar/generar',
      headers: auth,
      payload: { ofertaId },
    });
    const segunda = await fx.app.inject({
      method: 'POST',
      url: '/api/v1/optimizar/generar',
      headers: auth,
      payload: { ofertaId },
    });
    expect(segunda.statusCode).toBe(403);
  });
});
