import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { arrancarMongo, type MongoFixture } from './_mongo/setup.js';
import { MongoUsuarioRepository } from '@infrastructure/persistence/mongodb/MongoUsuarioRepository.js';
import { MongoCurriculumRepository } from '@infrastructure/persistence/mongodb/MongoCurriculumRepository.js';
import { MongoOfertaTrabajoRepository } from '@infrastructure/persistence/mongodb/MongoOfertaTrabajoRepository.js';
import { MongoCurriculumOptimizadoRepository } from '@infrastructure/persistence/mongodb/MongoCurriculumOptimizadoRepository.js';
import { Curriculum } from '@domain/entities/Curriculum.js';
import { OfertaTrabajo } from '@domain/entities/OfertaTrabajo.js';
import { CurriculumOptimizado } from '@domain/entities/CurriculumOptimizado.js';
import { ExtractorKeywords } from '@domain/services/ExtractorKeywords.js';
import { Email, MatchScore } from '@domain/value-objects/index.js';
import { datosCVManual, usuarioDePrueba } from './_fixtures.js';

const validadorOk = { validar: () => ({ valido: true, problemas: [] }) };
const extractor = new ExtractorKeywords();

describe('Repositorios MongoDB (con mongodb-memory-server)', () => {
  let fixture: MongoFixture;

  beforeAll(async () => {
    fixture = await arrancarMongo();
  }, 60_000);

  afterAll(async () => {
    await fixture.cerrar();
  });

  beforeEach(async () => {
    const db = fixture.cliente.obtenerDb();
    await Promise.all(
      ['usuarios', 'curriculums', 'ofertas', 'curriculums_optimizados'].map((c) =>
        db.collection(c).deleteMany({}),
      ),
    );
  });

  it('MongoUsuarioRepository: persiste y recupera por id y email', async () => {
    const repo = new MongoUsuarioRepository(fixture.cliente.obtenerDb());
    const u = usuarioDePrueba({ email: 'mongo@example.com' });
    u.registrarUso();
    await repo.guardar(u);
    const porId = await repo.buscarPorId(u.id);
    const porEmail = await repo.buscarPorEmail(Email.crear('mongo@example.com'));
    expect(porId?.email.valor()).toBe('mongo@example.com');
    expect(porEmail?.usosMesActual).toBe(1);
    expect(await repo.existePorEmail(Email.crear('mongo@example.com'))).toBe(true);
    expect(await repo.existePorEmail(Email.crear('otro@example.com'))).toBe(false);
  });

  it('MongoCurriculumRepository: round-trip preserva contenido completo', async () => {
    const repo = new MongoCurriculumRepository(fixture.cliente.obtenerDb());
    const u = usuarioDePrueba();
    const cv = Curriculum.crearManual(datosCVManual(), u.id);
    await repo.guardar(cv);
    const recuperado = await repo.buscarPorId(cv.id);
    expect(recuperado?.titulo).toBe('CV Backend');
    expect(recuperado?.experiencias[0]?.empresa).toBe('Acme');
    expect(recuperado?.habilidades.length).toBe(3);
    const lista = await repo.listarPorUsuario(u.id);
    expect(lista.length).toBe(1);
    await repo.eliminar(cv.id);
    expect(await repo.buscarPorId(cv.id)).toBeNull();
  });

  it('MongoOfertaTrabajoRepository: round-trip preserva keywords', async () => {
    const repo = new MongoOfertaTrabajoRepository(fixture.cliente.obtenerDb());
    const u = usuarioDePrueba();
    const oferta = OfertaTrabajo.crear(
      {
        titulo: 'Backend',
        empresa: 'Acme',
        descripcion: `typescript fastify mongodb${' el la de '.repeat(50)}`,
      },
      u.id,
      extractor,
    );
    await repo.guardar(oferta);
    const recuperada = await repo.buscarPorId(oferta.id);
    expect(recuperada?.keywordsExtraidas).toContain('typescript');
    expect((await repo.listarPorUsuario(u.id)).length).toBe(1);
  });

  it('MongoCurriculumOptimizadoRepository: round-trip preserva scores y contenido', async () => {
    const repo = new MongoCurriculumOptimizadoRepository(fixture.cliente.obtenerDb());
    const u = usuarioDePrueba();
    const cv = Curriculum.crearManual(datosCVManual(), u.id);
    const oferta = OfertaTrabajo.crear(
      {
        titulo: 'Backend',
        empresa: null,
        descripcion: `typescript${' el la '.repeat(60)}`,
      },
      u.id,
      extractor,
    );
    const cvOpt = CurriculumOptimizado.crear(
      {
        curriculumOrigenId: cv.id,
        ofertaId: oferta.id,
        usuarioId: u.id,
        contenidoOrigen: cv.contenido,
        contenidoOptimizado: cv.contenido,
        scoreOriginal: MatchScore.crear(40),
        scoreOptimizado: MatchScore.crear(80),
      },
      validadorOk,
    );
    await repo.guardar(cvOpt);
    const recuperado = await repo.buscarPorId(cvOpt.id);
    expect(recuperado?.scoreOptimizado.valor()).toBe(80);
    expect(recuperado?.obtenerMejoraPct()).toBe(100);
    expect((await repo.listarPorUsuario(u.id)).length).toBe(1);
  });

  it('asegurarIndices crea el índice único de email', async () => {
    const db = fixture.cliente.obtenerDb();
    await MongoUsuarioRepository.asegurarIndices(db);
    const repo = new MongoUsuarioRepository(db);
    const u1 = usuarioDePrueba({ email: 'dup@example.com' });
    const u2 = usuarioDePrueba({ email: 'dup@example.com' });
    await repo.guardar(u1);
    await expect(repo.guardar(u2)).rejects.toThrow();
  });
});
