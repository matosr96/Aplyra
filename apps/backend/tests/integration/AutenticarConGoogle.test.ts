import { describe, it, expect, beforeEach } from 'vitest';
import { AutenticarConGoogle } from '@application/use-cases/AutenticarConGoogle.js';
import { InMemoryUsuarioRepository } from '@infrastructure/persistence/in-memory/InMemoryUsuarioRepository.js';
import { FakeTokenGenerator } from './_fakes/FakeTokenGenerator.js';
import { FakeGoogleVerifier } from './_fakes/FakeGoogleVerifier.js';
import { CredencialesInvalidasError } from '@domain/errors/CredencialesInvalidasError.js';
import { Email } from '@domain/value-objects/Email.js';

describe('AutenticarConGoogle', () => {
  let usuarios: InMemoryUsuarioRepository;
  let tokens: FakeTokenGenerator;
  let google: FakeGoogleVerifier;
  let caso: AutenticarConGoogle;

  beforeEach(() => {
    usuarios = new InMemoryUsuarioRepository();
    tokens = new FakeTokenGenerator();
    google = new FakeGoogleVerifier({
      'token-valido-existente': {
        email: 'matos@example.com',
        nombre: 'Edgar Matos',
        googleSub: 'sub-matos',
      },
      'token-valido-nuevo': {
        email: 'nuevo@example.com',
        nombre: 'Usuario Nuevo',
        googleSub: 'sub-nuevo',
      },
      'token-sin-nombre': {
        email: 'sin-nombre@example.com',
        nombre: 'A',
        googleSub: 'sub-sin-nombre',
      },
    });
    caso = new AutenticarConGoogle(usuarios, google, tokens);
  });

  it('crea el usuario en el primer login y devuelve token JWT', async () => {
    const out = await caso.ejecutar({ idToken: 'token-valido-nuevo' });
    expect(out.token).toMatch(/^fake-token:/);
    expect(out.usuario.email).toBe('nuevo@example.com');
    expect(out.usuario.nombre).toBe('Usuario Nuevo');
    const persistido = await usuarios.buscarPorEmail(Email.crear('nuevo@example.com'));
    expect(persistido).not.toBeNull();
    expect(persistido?.passwordHash).toBe('google-oauth:sub-nuevo');
  });

  it('reusa el usuario existente cuando el email ya está registrado', async () => {
    await caso.ejecutar({ idToken: 'token-valido-existente' });
    await caso.ejecutar({ idToken: 'token-valido-existente' });
    const persistido = await usuarios.buscarPorEmail(Email.crear('matos@example.com'));
    expect(persistido).not.toBeNull();
    expect(google.llamadas.length).toBe(2);
  });

  it('lanza CredencialesInvalidasError con un idToken inválido', async () => {
    await expect(caso.ejecutar({ idToken: 'token-invalido' })).rejects.toThrow(
      CredencialesInvalidasError,
    );
  });

  it('lanza CredencialesInvalidasError con idToken vacío', async () => {
    await expect(caso.ejecutar({ idToken: '' })).rejects.toThrow(CredencialesInvalidasError);
  });

  it('cae al local-part del email cuando el nombre es muy corto', async () => {
    const out = await caso.ejecutar({ idToken: 'token-sin-nombre' });
    expect(out.usuario.nombre).toBe('sin-nombre');
  });
});
