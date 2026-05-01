import { describe, it, expect, beforeEach } from 'vitest';
import { AnalizarMatch } from '@application/use-cases/AnalizarMatch.js';
import { CalculadorMatch } from '@domain/services/CalculadorMatch.js';
import { ExtractorKeywords } from '@domain/services/ExtractorKeywords.js';
import { InMemoryUsuarioRepository } from '@infrastructure/persistence/in-memory/InMemoryUsuarioRepository.js';
import { InMemoryCurriculumRepository } from '@infrastructure/persistence/in-memory/InMemoryCurriculumRepository.js';
import { InMemoryOfertaTrabajoRepository } from '@infrastructure/persistence/in-memory/InMemoryOfertaTrabajoRepository.js';
import { Curriculum } from '@domain/entities/Curriculum.js';
import { OfertaTrabajo } from '@domain/entities/OfertaTrabajo.js';
import { CurriculumNoEncontradoError } from '@domain/errors/CurriculumNoEncontradoError.js';
import { OfertaId } from '@domain/value-objects/OfertaId.js';
import { datosCVManual, usuarioDePrueba } from './_fixtures.js';
import { FakeAnalizadorMatchIA } from './_fakes/FakeAnalizadorMatchIA.js';
import { FakeAsesorMatchIA } from './_fakes/FakeAsesorMatchIA.js';
import { InMemoryRegistroAnalisisMatchRepository } from '@infrastructure/persistence/in-memory/InMemoryRegistroAnalisisMatchRepository.js';
import { SHA256HashCalculator } from '@infrastructure/security/SHA256HashCalculator.js';

describe('AnalizarMatch', () => {
  let usuarios: InMemoryUsuarioRepository;
  let curriculums: InMemoryCurriculumRepository;
  let ofertas: InMemoryOfertaTrabajoRepository;
  let caso: AnalizarMatch;
  const extractor = new ExtractorKeywords();

  beforeEach(() => {
    usuarios = new InMemoryUsuarioRepository();
    curriculums = new InMemoryCurriculumRepository();
    ofertas = new InMemoryOfertaTrabajoRepository();
    caso = new AnalizarMatch({
      curriculums,
      ofertas,
      calculador: new CalculadorMatch(extractor),
    });
  });

  async function arrange() {
    const usuario = usuarioDePrueba();
    await usuarios.guardar(usuario);
    const cv = Curriculum.crearManual(datosCVManual(), usuario.id);
    await curriculums.guardar(cv);
    const oferta = OfertaTrabajo.crear(
      {
        titulo: 'Backend',
        empresa: null,
        descripcion: `typescript fastify mongodb${' el la de '.repeat(50)}`,
      },
      usuario.id,
      extractor,
    );
    await ofertas.guardar(oferta);
    return { usuario, cv, oferta };
  }

  it('devuelve score, keywords encontradas y faltantes', async () => {
    const { usuario, oferta } = await arrange();
    const out = await caso.ejecutar({
      usuarioId: usuario.id.valor(),
      ofertaId: oferta.id.valor(),
    });
    expect(out.score).toBeGreaterThan(0);
    expect(out.keywordsEncontradas).toContain('typescript');
  });

  it('lanza error si el usuario no tiene perfil aún', async () => {
    const sinPerfil = usuarioDePrueba({ email: 'sin@x.com' });
    await usuarios.guardar(sinPerfil);
    const { oferta } = await arrange();
    await expect(
      caso.ejecutar({ usuarioId: sinPerfil.id.valor(), ofertaId: oferta.id.valor() }),
    ).rejects.toThrow(CurriculumNoEncontradoError);
  });

  it('lanza error si la oferta no existe', async () => {
    const { usuario } = await arrange();
    await expect(
      caso.ejecutar({
        usuarioId: usuario.id.valor(),
        ofertaId: OfertaId.generar().valor(),
      }),
    ).rejects.toThrow(CurriculumNoEncontradoError);
  });

  describe('con AnalizadorMatchIA inyectado', () => {
    it('usa el analizador IA y mapea su resultado al output del caso de uso', async () => {
      const analizadorIA = new FakeAnalizadorMatchIA({
        score: 87,
        keywordsEncontradas: ['React', 'TypeScript'],
        keywordsFaltantes: ['Docker'],
        sugerenciasPorSeccion: new Map([
          ['habilidades', ['Añade Docker si lo has usado.']],
          ['experiencia', ['Reformula logros con verbos de acción.']],
        ]),
      });
      const conIA = new AnalizarMatch({
        curriculums,
        ofertas,
        calculador: new CalculadorMatch(extractor),
        analizadorIA,
      });
      const { usuario, oferta } = await arrange();

      const out = await conIA.ejecutar({
        usuarioId: usuario.id.valor(),
        ofertaId: oferta.id.valor(),
      });

      expect(analizadorIA.llamadas).toHaveLength(1);
      expect(out.score).toBe(87);
      expect(out.keywordsEncontradas).toEqual(['React', 'TypeScript']);
      expect(out.keywordsFaltantes).toEqual(['Docker']);
      expect(out.sugerenciasPorSeccion.habilidades?.[0]).toContain('Docker');
    });

    it('cae al heurístico cuando el analizador IA lanza', async () => {
      const analizadorIA = new FakeAnalizadorMatchIA(new Error('Gemini caído'));
      const logger = { warn: () => undefined };
      const conIA = new AnalizarMatch({
        curriculums,
        ofertas,
        calculador: new CalculadorMatch(extractor),
        analizadorIA,
        logger,
      });
      const { usuario, oferta } = await arrange();

      const out = await conIA.ejecutar({
        usuarioId: usuario.id.valor(),
        ofertaId: oferta.id.valor(),
      });

      expect(analizadorIA.llamadas).toHaveLength(1);
      expect(out.score).toBeGreaterThan(0);
      expect(out.keywordsEncontradas).toContain('typescript');
    });

    it('llama al asesor IA y devuelve analisisDetallado cuando ambos están configurados', async () => {
      const analizadorIA = new FakeAnalizadorMatchIA({
        score: 80,
        keywordsEncontradas: ['typescript'],
        keywordsFaltantes: ['docker'],
        sugerenciasPorSeccion: new Map([['habilidades', ['Añade Docker']]]),
      });
      const asesorIA = new FakeAsesorMatchIA();
      const conIA = new AnalizarMatch({
        curriculums,
        ofertas,
        calculador: new CalculadorMatch(extractor),
        analizadorIA,
        asesorIA,
      });
      const { usuario, oferta } = await arrange();

      const out = await conIA.ejecutar({
        usuarioId: usuario.id.valor(),
        ofertaId: oferta.id.valor(),
      });

      expect(asesorIA.llamadas).toHaveLength(1);
      expect(asesorIA.llamadas[0]?.analisisBase.score).toBe(80);
      expect(out.analisisDetallado).toBeDefined();
      expect(out.analisisDetallado?.veredicto.recomendacion).toBe('aplicar_con_ajustes');
      expect(out.analisisDetallado?.planDeAccion[0]?.accion).toContain('competencia X');
    });

    it('omite analisisDetallado y no rompe si la asesoría falla', async () => {
      const analizadorIA = new FakeAnalizadorMatchIA({
        score: 50,
        keywordsEncontradas: [],
        keywordsFaltantes: [],
        sugerenciasPorSeccion: new Map(),
      });
      const asesorIA = new FakeAsesorMatchIA(new Error('LLM caído'));
      const logger = { warn: () => undefined };
      const conIA = new AnalizarMatch({
        curriculums,
        ofertas,
        calculador: new CalculadorMatch(extractor),
        analizadorIA,
        asesorIA,
        logger,
      });
      const { usuario, oferta } = await arrange();

      const out = await conIA.ejecutar({
        usuarioId: usuario.id.valor(),
        ofertaId: oferta.id.valor(),
      });

      expect(out.score).toBe(50);
      expect(out.analisisDetallado).toBeUndefined();
    });

    it('no invoca al asesor IA si el análisis base cae a heurístico (sin iaResultado)', async () => {
      const analizadorIA = new FakeAnalizadorMatchIA(new Error('IA caída'));
      const asesorIA = new FakeAsesorMatchIA();
      const logger = { warn: () => undefined };
      const conIA = new AnalizarMatch({
        curriculums,
        ofertas,
        calculador: new CalculadorMatch(extractor),
        analizadorIA,
        asesorIA,
        logger,
      });
      const { usuario, oferta } = await arrange();

      const out = await conIA.ejecutar({
        usuarioId: usuario.id.valor(),
        ofertaId: oferta.id.valor(),
      });

      expect(asesorIA.llamadas).toHaveLength(0);
      expect(out.analisisDetallado).toBeUndefined();
      expect(out.score).toBeGreaterThan(0);
    });

    describe('caché por similitud', () => {
      it('persiste el análisis y reutiliza para una oferta con keywords casi idénticas', async () => {
        const registros = new InMemoryRegistroAnalisisMatchRepository();
        const hasher = new SHA256HashCalculator();
        const analizadorIA = new FakeAnalizadorMatchIA({
          score: 75,
          keywordsEncontradas: ['typescript'],
          keywordsFaltantes: [],
          sugerenciasPorSeccion: new Map(),
        });
        const asesorIA = new FakeAsesorMatchIA();
        const conIA = new AnalizarMatch({
          curriculums,
          ofertas,
          calculador: new CalculadorMatch(extractor),
          analizadorIA,
          asesorIA,
          registros,
          hasher,
        });
        const { usuario, oferta } = await arrange();

        const out1 = await conIA.ejecutar({
          usuarioId: usuario.id.valor(),
          ofertaId: oferta.id.valor(),
        });
        expect(out1.reutilizado).toBeUndefined();
        expect(analizadorIA.llamadas).toHaveLength(1);
        expect(asesorIA.llamadas).toHaveLength(1);

        const ofertaSimilar = OfertaTrabajo.crear(
          {
            titulo: 'Backend Senior',
            empresa: null,
            descripcion: `typescript fastify mongodb${' el la de '.repeat(50)}`,
          },
          usuario.id,
          extractor,
        );
        await ofertas.guardar(ofertaSimilar);

        const out2 = await conIA.ejecutar({
          usuarioId: usuario.id.valor(),
          ofertaId: ofertaSimilar.id.valor(),
        });
        expect(out2.reutilizado).toBeDefined();
        expect(out2.reutilizado?.ofertaSimilarId).toBe(oferta.id.valor());
        expect(out2.reutilizado?.similitud).toBeGreaterThanOrEqual(0.6);
        expect(out2.reutilizado?.conteoReusos).toBe(1);
        expect(out2.analisisDetallado).toBeDefined();
        expect(analizadorIA.llamadas).toHaveLength(1);
        expect(asesorIA.llamadas).toHaveLength(1);
      });

      it('no reutiliza si las keywords no superan el umbral', async () => {
        const registros = new InMemoryRegistroAnalisisMatchRepository();
        const hasher = new SHA256HashCalculator();
        const analizadorIA = new FakeAnalizadorMatchIA({
          score: 60,
          keywordsEncontradas: [],
          keywordsFaltantes: [],
          sugerenciasPorSeccion: new Map(),
        });
        const asesorIA = new FakeAsesorMatchIA();
        const conIA = new AnalizarMatch({
          curriculums,
          ofertas,
          calculador: new CalculadorMatch(extractor),
          analizadorIA,
          asesorIA,
          registros,
          hasher,
        });
        const { usuario, oferta } = await arrange();

        await conIA.ejecutar({
          usuarioId: usuario.id.valor(),
          ofertaId: oferta.id.valor(),
        });

        const ofertaDistinta = OfertaTrabajo.crear(
          {
            titulo: 'Diseñador UX',
            empresa: null,
            descripcion: `figma sketch wireframes prototipos investigacion usabilidad accesibilidad${' y de la el '.repeat(50)}`,
          },
          usuario.id,
          extractor,
        );
        await ofertas.guardar(ofertaDistinta);

        const out2 = await conIA.ejecutar({
          usuarioId: usuario.id.valor(),
          ofertaId: ofertaDistinta.id.valor(),
        });
        expect(out2.reutilizado).toBeUndefined();
        expect(analizadorIA.llamadas).toHaveLength(2);
        expect(asesorIA.llamadas).toHaveLength(2);
      });
    });

    it('no llama al analizador IA cuando el CV o la oferta faltan', async () => {
      const analizadorIA = new FakeAnalizadorMatchIA({
        score: 50,
        keywordsEncontradas: [],
        keywordsFaltantes: [],
        sugerenciasPorSeccion: new Map(),
      });
      const conIA = new AnalizarMatch({
        curriculums,
        ofertas,
        calculador: new CalculadorMatch(extractor),
        analizadorIA,
      });
      const sinPerfil = usuarioDePrueba({ email: 'sin@x.com' });
      await usuarios.guardar(sinPerfil);
      const { oferta } = await arrange();

      await expect(
        conIA.ejecutar({ usuarioId: sinPerfil.id.valor(), ofertaId: oferta.id.valor() }),
      ).rejects.toThrow(CurriculumNoEncontradoError);
      expect(analizadorIA.llamadas).toHaveLength(0);
    });
  });
});
