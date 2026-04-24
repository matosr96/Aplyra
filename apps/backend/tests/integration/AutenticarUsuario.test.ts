import { describe, it, expect, beforeEach } from 'vitest';
import { AutenticarUsuario } from '@application/use-cases/AutenticarUsuario.js';
import { RegistrarUsuario } from '@application/use-cases/RegistrarUsuario.js';
import { InMemoryUsuarioRepository } from '@infrastructure/persistence/in-memory/InMemoryUsuarioRepository.js';
import { FakePasswordHasher } from './_fakes/FakePasswordHasher.js';
import { FakeTokenGenerator } from './_fakes/FakeTokenGenerator.js';
import { CredencialesInvalidasError } from '@domain/errors/CredencialesInvalidasError.js';

describe('AutenticarUsuario', () => {
  let usuarios: InMemoryUsuarioRepository;
  let hasher: FakePasswordHasher;
  let tokens: FakeTokenGenerator;
  let auth: AutenticarUsuario;

  beforeEach(async () => {
    usuarios = new InMemoryUsuarioRepository();
    hasher = new FakePasswordHasher();
    tokens = new FakeTokenGenerator();
    await new RegistrarUsuario(usuarios, hasher).ejecutar({
      email: 'matos@example.com',
      nombre: 'Edgar Matos',
      password: 'ClaveSegura1',
    });
    auth = new AutenticarUsuario(usuarios, hasher, tokens);
  });

  it('devuelve token cuando email + password coinciden', async () => {
    const out = await auth.ejecutar({
      email: 'matos@example.com',
      password: 'ClaveSegura1',
    });
    expect(out.token).toMatch(/^fake-token:/);
    expect(out.usuario.email).toBe('matos@example.com');
    expect(out.usuario.nombre).toBe('Edgar Matos');
  });

  it('lanza CredencialesInvalidasError si el email no existe', async () => {
    await expect(
      auth.ejecutar({ email: 'desconocido@x.com', password: 'ClaveSegura1' }),
    ).rejects.toThrow(CredencialesInvalidasError);
  });

  it('lanza CredencialesInvalidasError si el password no coincide', async () => {
    await expect(
      auth.ejecutar({ email: 'matos@example.com', password: 'OtraClave1' }),
    ).rejects.toThrow(CredencialesInvalidasError);
  });

  it('lanza CredencialesInvalidasError si el password no cumple política (no leak)', async () => {
    await expect(auth.ejecutar({ email: 'matos@example.com', password: 'corta' })).rejects.toThrow(
      CredencialesInvalidasError,
    );
  });
});
