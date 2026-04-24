import { describe, it, expect, beforeEach } from 'vitest';
import { SubirCurriculum } from '@application/use-cases/SubirCurriculum.js';
import { InMemoryUsuarioRepository } from '@infrastructure/persistence/in-memory/InMemoryUsuarioRepository.js';
import { InMemoryCurriculumRepository } from '@infrastructure/persistence/in-memory/InMemoryCurriculumRepository.js';
import { FakeCVParser } from './_fakes/FakeCVParser.js';
import { datosCVManual, usuarioDePrueba } from './_fixtures.js';
import { FormatoNoSoportadoError } from '@application/errors/FormatoNoSoportadoError.js';
import { UsuarioNoEncontradoError } from '@domain/errors/UsuarioNoEncontradoError.js';
import { UsuarioId } from '@domain/value-objects/UsuarioId.js';

describe('SubirCurriculum', () => {
  let usuarios: InMemoryUsuarioRepository;
  let curriculums: InMemoryCurriculumRepository;
  let parser: FakeCVParser;
  let caso: SubirCurriculum;

  beforeEach(async () => {
    usuarios = new InMemoryUsuarioRepository();
    curriculums = new InMemoryCurriculumRepository();
    const datos = datosCVManual();
    const { titulo: _ignorado, ...sinTitulo } = datos;
    parser = new FakeCVParser(sinTitulo);
    caso = new SubirCurriculum(usuarios, curriculums, parser);
  });

  it('parsea, construye y persiste el CV', async () => {
    const usuario = usuarioDePrueba();
    await usuarios.guardar(usuario);

    const out = await caso.ejecutar({
      usuarioId: usuario.id.valor(),
      titulo: 'Mi CV',
      archivo: {
        contenido: Buffer.from('pdf-bytes'),
        mimeType: 'application/pdf',
        nombreOriginal: 'cv.pdf',
      },
    });
    expect(out.titulo).toBe('Mi CV');
    expect(out.experiencias).toBe(1);
    const lista = await curriculums.listarPorUsuario(usuario.id);
    expect(lista.length).toBe(1);
  });

  it('rechaza mime type no soportado', async () => {
    const usuario = usuarioDePrueba();
    await usuarios.guardar(usuario);
    await expect(
      caso.ejecutar({
        usuarioId: usuario.id.valor(),
        titulo: 'X',
        archivo: { contenido: Buffer.from(''), mimeType: 'image/png', nombreOriginal: 'cv.png' },
      }),
    ).rejects.toThrow(FormatoNoSoportadoError);
  });

  it('rechaza usuario inexistente', async () => {
    await expect(
      caso.ejecutar({
        usuarioId: UsuarioId.generar().valor(),
        titulo: 'X',
        archivo: {
          contenido: Buffer.from(''),
          mimeType: 'application/pdf',
          nombreOriginal: 'cv.pdf',
        },
      }),
    ).rejects.toThrow(UsuarioNoEncontradoError);
  });
});
