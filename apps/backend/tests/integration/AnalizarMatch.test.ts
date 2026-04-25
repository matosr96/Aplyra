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
    caso = new AnalizarMatch(curriculums, ofertas, new CalculadorMatch(extractor));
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
});
