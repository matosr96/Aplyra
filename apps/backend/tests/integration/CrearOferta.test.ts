import { describe, it, expect, beforeEach } from 'vitest';
import { CrearOferta } from '@application/use-cases/CrearOferta.js';
import { ExtractorKeywords } from '@domain/services/ExtractorKeywords.js';
import { InMemoryUsuarioRepository } from '@infrastructure/persistence/in-memory/InMemoryUsuarioRepository.js';
import { InMemoryOfertaTrabajoRepository } from '@infrastructure/persistence/in-memory/InMemoryOfertaTrabajoRepository.js';
import { OfertaInsuficienteError } from '@domain/errors/OfertaInsuficienteError.js';
import { UsuarioNoEncontradoError } from '@domain/errors/UsuarioNoEncontradoError.js';
import { UsuarioId } from '@domain/value-objects/UsuarioId.js';
import { usuarioDePrueba } from './_fixtures.js';

const descripcion = `Buscamos backend engineer con typescript fastify mongodb${' palabra'.repeat(120)}`;

describe('CrearOferta', () => {
  let usuarios: InMemoryUsuarioRepository;
  let ofertas: InMemoryOfertaTrabajoRepository;
  let caso: CrearOferta;

  beforeEach(() => {
    usuarios = new InMemoryUsuarioRepository();
    ofertas = new InMemoryOfertaTrabajoRepository();
    caso = new CrearOferta(usuarios, ofertas, new ExtractorKeywords());
  });

  it('crea la oferta y devuelve keywords extraídas', async () => {
    const u = usuarioDePrueba();
    await usuarios.guardar(u);
    const out = await caso.ejecutar({
      usuarioId: u.id.valor(),
      titulo: 'Backend Senior',
      empresa: 'Acme',
      descripcion,
    });
    expect(out.titulo).toBe('Backend Senior');
    expect(out.keywordsExtraidas.length).toBeGreaterThan(0);
    expect(out.keywordsExtraidas).toContain('typescript');
  });

  it('rechaza descripción menor a 100 palabras', async () => {
    const u = usuarioDePrueba();
    await usuarios.guardar(u);
    await expect(
      caso.ejecutar({
        usuarioId: u.id.valor(),
        titulo: 'X',
        empresa: null,
        descripcion: 'pocas palabras nada más',
      }),
    ).rejects.toThrow(OfertaInsuficienteError);
  });

  it('rechaza usuario inexistente', async () => {
    await expect(
      caso.ejecutar({
        usuarioId: UsuarioId.generar().valor(),
        titulo: 'X',
        empresa: null,
        descripcion,
      }),
    ).rejects.toThrow(UsuarioNoEncontradoError);
  });
});
