import { describe, it, expect, beforeEach } from 'vitest';
import { GenerarCurriculumOptimizado } from '@application/use-cases/GenerarCurriculumOptimizado.js';
import { CalculadorMatch } from '@domain/services/CalculadorMatch.js';
import { ExtractorKeywords } from '@domain/services/ExtractorKeywords.js';
import { ValidadorIntegridadCV } from '@domain/services/ValidadorIntegridadCV.js';
import { Curriculum } from '@domain/entities/Curriculum.js';
import { OfertaTrabajo } from '@domain/entities/OfertaTrabajo.js';
import { ContenidoCV, Experiencia, Educacion } from '@domain/value-objects/index.js';
import type { Habilidad } from '@domain/value-objects/index.js';
import { InMemoryUsuarioRepository } from '@infrastructure/persistence/in-memory/InMemoryUsuarioRepository.js';
import { InMemoryCurriculumRepository } from '@infrastructure/persistence/in-memory/InMemoryCurriculumRepository.js';
import { InMemoryOfertaTrabajoRepository } from '@infrastructure/persistence/in-memory/InMemoryOfertaTrabajoRepository.js';
import { InMemoryCurriculumOptimizadoRepository } from '@infrastructure/persistence/in-memory/InMemoryCurriculumOptimizadoRepository.js';
import { FakeAIProvider } from './_fakes/FakeAIProvider.js';
import { LimiteUsoExcedidoError } from '@domain/errors/LimiteUsoExcedidoError.js';
import { CurriculumInvalidoError } from '@domain/errors/CurriculumInvalidoError.js';
import { datosCVManual, usuarioDePrueba } from './_fixtures.js';

const extractor = new ExtractorKeywords();
const calculador = new CalculadorMatch(extractor);
const validador = new ValidadorIntegridadCV();

function ofertaPrueba(usuarioId: ReturnType<typeof usuarioDePrueba>['id']) {
  return OfertaTrabajo.crear(
    {
      titulo: 'Backend',
      empresa: null,
      descripcion: `typescript fastify mongodb${' el la de '.repeat(50)}`,
    },
    usuarioId,
    extractor,
  );
}

describe('GenerarCurriculumOptimizado', () => {
  let usuarios: InMemoryUsuarioRepository;
  let curriculums: InMemoryCurriculumRepository;
  let ofertas: InMemoryOfertaTrabajoRepository;
  let optimizados: InMemoryCurriculumOptimizadoRepository;

  beforeEach(() => {
    usuarios = new InMemoryUsuarioRepository();
    curriculums = new InMemoryCurriculumRepository();
    ofertas = new InMemoryOfertaTrabajoRepository();
    optimizados = new InMemoryCurriculumOptimizadoRepository();
  });

  function nuevoCaso(ai: FakeAIProvider) {
    return new GenerarCurriculumOptimizado(
      usuarios,
      curriculums,
      ofertas,
      optimizados,
      ai,
      calculador,
      validador,
    );
  }

  it('genera un CV optimizado válido y registra el uso del usuario', async () => {
    const usuario = usuarioDePrueba({ limite: 2 });
    await usuarios.guardar(usuario);
    const cv = Curriculum.crearManual(datosCVManual(), usuario.id);
    await curriculums.guardar(cv);
    const oferta = ofertaPrueba(usuario.id);
    await ofertas.guardar(oferta);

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
            logros: input.keywordsObjetivo.map(
              (k) => `Implementé soluciones con ${k} reformulando logro original`,
            ),
          }),
        ),
        educacion: [...input.curriculumOriginal.educacion],
        idiomas: [...input.curriculumOriginal.idiomas],
        certificaciones: [...input.curriculumOriginal.certificaciones],
      }),
    );

    const out = await nuevoCaso(ai).ejecutar({
      usuarioId: usuario.id.valor(),
      curriculumId: cv.id.valor(),
      ofertaId: oferta.id.valor(),
    });

    expect(out.curriculumOptimizadoId).toMatch(/^[0-9a-f-]{36}$/);
    expect(out.scoreOptimizado).toBeGreaterThanOrEqual(out.scoreOriginal);
    expect((await usuarios.buscarPorId(usuario.id))!.usosMesActual).toBe(1);
    expect((await optimizados.listarPorUsuario(usuario.id)).length).toBe(1);
    expect(ai.llamadas.length).toBe(1);
  });

  it('lanza LimiteUsoExcedidoError sin llamar al AIProvider', async () => {
    const usuario = usuarioDePrueba({ limite: 1 });
    usuario.registrarUso();
    await usuarios.guardar(usuario);
    const cv = Curriculum.crearManual(datosCVManual(), usuario.id);
    await curriculums.guardar(cv);
    const oferta = ofertaPrueba(usuario.id);
    await ofertas.guardar(oferta);

    const ai = new FakeAIProvider(() => {
      throw new Error('no debe ser invocado');
    });
    await expect(
      nuevoCaso(ai).ejecutar({
        usuarioId: usuario.id.valor(),
        curriculumId: cv.id.valor(),
        ofertaId: oferta.id.valor(),
      }),
    ).rejects.toThrow(LimiteUsoExcedidoError);
    expect(ai.llamadas.length).toBe(0);
  });

  it('lanza CurriculumInvalidoError si la IA inventa una experiencia', async () => {
    const usuario = usuarioDePrueba({ limite: 5 });
    await usuarios.guardar(usuario);
    const cv = Curriculum.crearManual(datosCVManual(), usuario.id);
    await curriculums.guardar(cv);
    const oferta = ofertaPrueba(usuario.id);
    await ofertas.guardar(oferta);

    const inventada = Experiencia.crear({
      empresa: 'NASA',
      puesto: 'Astronauta',
      fechaInicio: new Date('2020-01-01'),
      fechaFin: null,
      logros: ['fake'],
    });
    const ai = new FakeAIProvider((input) =>
      ContenidoCV.crear({
        ...input.curriculumOriginal,
        habilidades: [...input.curriculumOriginal.habilidades],
        experiencias: [...input.curriculumOriginal.experiencias, inventada],
        educacion: [...input.curriculumOriginal.educacion],
        idiomas: [...input.curriculumOriginal.idiomas],
        certificaciones: [...input.curriculumOriginal.certificaciones],
      }),
    );
    await expect(
      nuevoCaso(ai).ejecutar({
        usuarioId: usuario.id.valor(),
        curriculumId: cv.id.valor(),
        ofertaId: oferta.id.valor(),
      }),
    ).rejects.toThrow(CurriculumInvalidoError);
    // Si la IA inventa, el uso NO se registra
    expect((await usuarios.buscarPorId(usuario.id))!.usosMesActual).toBe(0);
  });

  it('lanza CurriculumInvalidoError si scoreOptimizado < scoreOriginal', async () => {
    const usuario = usuarioDePrueba({ limite: 5 });
    await usuarios.guardar(usuario);
    const cv = Curriculum.crearManual(datosCVManual(), usuario.id);
    await curriculums.guardar(cv);
    const oferta = ofertaPrueba(usuario.id);
    await ofertas.guardar(oferta);

    // IA devuelve un CV optimizado SIN ninguna habilidad → score baja
    const ai = new FakeAIProvider((input) =>
      ContenidoCV.crear({
        datosPersonales: input.curriculumOriginal.datosPersonales,
        experiencias: [
          Experiencia.crear({
            empresa: input.curriculumOriginal.experiencias[0]!.empresa,
            puesto: input.curriculumOriginal.experiencias[0]!.puesto,
            fechaInicio: input.curriculumOriginal.experiencias[0]!.fechaInicio,
            fechaFin: input.curriculumOriginal.experiencias[0]!.fechaFin,
            logros: [],
          }),
        ],
        educacion: input.curriculumOriginal.educacion.map((e) =>
          Educacion.crear({
            institucion: e.institucion,
            titulo: e.titulo,
            fechaInicio: e.fechaInicio,
            fechaFin: e.fechaFin,
          }),
        ),
        habilidades: [] as Habilidad[],
        idiomas: [...input.curriculumOriginal.idiomas],
        certificaciones: [...input.curriculumOriginal.certificaciones],
      }),
    );
    await expect(
      nuevoCaso(ai).ejecutar({
        usuarioId: usuario.id.valor(),
        curriculumId: cv.id.valor(),
        ofertaId: oferta.id.valor(),
      }),
    ).rejects.toThrow(CurriculumInvalidoError);
  });
});
