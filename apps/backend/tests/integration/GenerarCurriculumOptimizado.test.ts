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
import { FakeAnalizadorMatchIA } from './_fakes/FakeAnalizadorMatchIA.js';
import { FakeAsesorMatchIA } from './_fakes/FakeAsesorMatchIA.js';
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

  function nuevoCaso(
    ai: FakeAIProvider,
    extras: { analizadorIA?: FakeAnalizadorMatchIA; asesorIA?: FakeAsesorMatchIA } = {},
  ) {
    return new GenerarCurriculumOptimizado({
      usuarios,
      curriculums,
      ofertas,
      optimizados,
      ai,
      calculador,
      validador,
      ...(extras.analizadorIA && { analizadorIA: extras.analizadorIA }),
      ...(extras.asesorIA && { asesorIA: extras.asesorIA }),
    });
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
        ofertaId: oferta.id.valor(),
      }),
    ).rejects.toThrow(CurriculumInvalidoError);
  });

  describe('análisis detallado del optimizado', () => {
    function aiQueOptimizaMinimamente() {
      return new FakeAIProvider((input) =>
        ContenidoCV.crear({
          ...input.curriculumOriginal,
          habilidades: [...input.curriculumOriginal.habilidades],
          experiencias: input.curriculumOriginal.experiencias.map((e) =>
            Experiencia.crear({
              empresa: e.empresa,
              puesto: e.puesto,
              fechaInicio: e.fechaInicio,
              fechaFin: e.fechaFin,
              logros: input.keywordsObjetivo.map((k) => `Aporté valor con ${k} en proyectos`),
            }),
          ),
          educacion: [...input.curriculumOriginal.educacion],
          idiomas: [...input.curriculumOriginal.idiomas],
          certificaciones: [...input.curriculumOriginal.certificaciones],
        }),
      );
    }

    async function arrange() {
      const usuario = usuarioDePrueba({ limite: 5 });
      await usuarios.guardar(usuario);
      const cv = Curriculum.crearManual(datosCVManual(), usuario.id);
      await curriculums.guardar(cv);
      const oferta = ofertaPrueba(usuario.id);
      await ofertas.guardar(oferta);
      return { usuario, oferta };
    }

    it('devuelve analisisDetallado cuando ambos asesores IA están disponibles', async () => {
      const { usuario, oferta } = await arrange();
      const analizadorIA = new FakeAnalizadorMatchIA({
        score: 90,
        keywordsEncontradas: ['typescript'],
        keywordsFaltantes: [],
        sugerenciasPorSeccion: new Map(),
      });
      const asesorIA = new FakeAsesorMatchIA();

      const out = await nuevoCaso(aiQueOptimizaMinimamente(), {
        analizadorIA,
        asesorIA,
      }).ejecutar({ usuarioId: usuario.id.valor(), ofertaId: oferta.id.valor() });

      expect(analizadorIA.llamadas).toHaveLength(1);
      expect(asesorIA.llamadas).toHaveLength(1);
      expect(out.analisisDetallado).toBeDefined();
      expect(out.analisisDetallado?.veredicto.nivelEncaje).toBe('medio');
    });

    it('devuelve sin analisisDetallado si el asesor IA no está configurado', async () => {
      const { usuario, oferta } = await arrange();

      const out = await nuevoCaso(aiQueOptimizaMinimamente()).ejecutar({
        usuarioId: usuario.id.valor(),
        ofertaId: oferta.id.valor(),
      });

      expect(out.analisisDetallado).toBeUndefined();
      expect(out.curriculumOptimizadoId).toBeDefined();
    });

    it('omite analisisDetallado pero no falla el caso de uso si la asesoría IA lanza', async () => {
      const { usuario, oferta } = await arrange();
      const analizadorIA = new FakeAnalizadorMatchIA({
        score: 90,
        keywordsEncontradas: [],
        keywordsFaltantes: [],
        sugerenciasPorSeccion: new Map(),
      });
      const asesorIA = new FakeAsesorMatchIA(new Error('LLM down'));

      const out = await nuevoCaso(aiQueOptimizaMinimamente(), {
        analizadorIA,
        asesorIA,
      }).ejecutar({ usuarioId: usuario.id.valor(), ofertaId: oferta.id.valor() });

      expect(out.analisisDetallado).toBeUndefined();
      expect(out.curriculumOptimizadoId).toBeDefined();
    });
  });
});
