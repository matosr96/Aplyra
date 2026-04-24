import { describe, it, expect, beforeEach } from 'vitest';
import { CrearCurriculumManual } from '@application/use-cases/CrearCurriculumManual.js';
import { InMemoryUsuarioRepository } from '@infrastructure/persistence/in-memory/InMemoryUsuarioRepository.js';
import { InMemoryCurriculumRepository } from '@infrastructure/persistence/in-memory/InMemoryCurriculumRepository.js';
import { datosCVManual, usuarioDePrueba } from './_fixtures.js';
import { UsuarioNoEncontradoError } from '@domain/errors/UsuarioNoEncontradoError.js';
import { UsuarioId } from '@domain/value-objects/UsuarioId.js';

describe('CrearCurriculumManual', () => {
  let usuarios: InMemoryUsuarioRepository;
  let curriculums: InMemoryCurriculumRepository;
  let caso: CrearCurriculumManual;

  beforeEach(() => {
    usuarios = new InMemoryUsuarioRepository();
    curriculums = new InMemoryCurriculumRepository();
    caso = new CrearCurriculumManual(usuarios, curriculums);
  });

  it('persiste un CV manual asociado al usuario', async () => {
    const usuario = usuarioDePrueba();
    await usuarios.guardar(usuario);
    const out = await caso.ejecutar({ usuarioId: usuario.id.valor(), datos: datosCVManual() });
    expect(out.titulo).toBe('CV Backend');
    const lista = await curriculums.listarPorUsuario(usuario.id);
    expect(lista[0]?.id.valor()).toBe(out.curriculumId);
  });

  it('rechaza usuario inexistente', async () => {
    await expect(
      caso.ejecutar({ usuarioId: UsuarioId.generar().valor(), datos: datosCVManual() }),
    ).rejects.toThrow(UsuarioNoEncontradoError);
  });
});
