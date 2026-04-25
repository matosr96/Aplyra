import { describe, it, expect, beforeEach } from 'vitest';
import { GuardarPerfil } from '@application/use-cases/GuardarPerfil.js';
import { ObtenerPerfil } from '@application/use-cases/ObtenerPerfil.js';
import { InMemoryUsuarioRepository } from '@infrastructure/persistence/in-memory/InMemoryUsuarioRepository.js';
import { InMemoryCurriculumRepository } from '@infrastructure/persistence/in-memory/InMemoryCurriculumRepository.js';
import { UsuarioNoEncontradoError } from '@domain/errors/UsuarioNoEncontradoError.js';
import { UsuarioId } from '@domain/value-objects/UsuarioId.js';
import { datosCVManual, usuarioDePrueba } from './_fixtures.js';

describe('GuardarPerfil', () => {
  let usuarios: InMemoryUsuarioRepository;
  let curriculums: InMemoryCurriculumRepository;
  let guardar: GuardarPerfil;
  let obtener: ObtenerPerfil;

  beforeEach(() => {
    usuarios = new InMemoryUsuarioRepository();
    curriculums = new InMemoryCurriculumRepository();
    guardar = new GuardarPerfil(usuarios, curriculums);
    obtener = new ObtenerPerfil(curriculums);
  });

  it('crea el perfil la primera vez (creadoAhora=true)', async () => {
    const u = usuarioDePrueba();
    await usuarios.guardar(u);
    const out = await guardar.ejecutar({ usuarioId: u.id.valor(), datos: datosCVManual() });
    expect(out.creadoAhora).toBe(true);
    expect(out.titulo).toBe('CV Backend');
    expect((await curriculums.listarPorUsuario(u.id)).length).toBe(1);
  });

  it('reemplaza el perfil existente conservando id y fechaCreacion', async () => {
    const u = usuarioDePrueba();
    await usuarios.guardar(u);
    const primero = await guardar.ejecutar({ usuarioId: u.id.valor(), datos: datosCVManual() });
    const segundo = await guardar.ejecutar({
      usuarioId: u.id.valor(),
      datos: datosCVManual({ titulo: 'CV actualizado' }),
    });
    expect(segundo.creadoAhora).toBe(false);
    expect(segundo.curriculumId).toBe(primero.curriculumId);
    expect(segundo.titulo).toBe('CV actualizado');
    expect((await curriculums.listarPorUsuario(u.id)).length).toBe(1);
  });

  it('rechaza si el usuario no existe', async () => {
    await expect(
      guardar.ejecutar({ usuarioId: UsuarioId.generar().valor(), datos: datosCVManual() }),
    ).rejects.toThrow(UsuarioNoEncontradoError);
  });

  it('ObtenerPerfil devuelve null si no hay perfil', async () => {
    const u = usuarioDePrueba();
    await usuarios.guardar(u);
    expect(await obtener.ejecutar({ usuarioId: u.id.valor() })).toBeNull();
  });

  it('ObtenerPerfil devuelve el perfil tras guardar', async () => {
    const u = usuarioDePrueba();
    await usuarios.guardar(u);
    await guardar.ejecutar({ usuarioId: u.id.valor(), datos: datosCVManual() });
    const cv = await obtener.ejecutar({ usuarioId: u.id.valor() });
    expect(cv?.titulo).toBe('CV Backend');
  });
});
