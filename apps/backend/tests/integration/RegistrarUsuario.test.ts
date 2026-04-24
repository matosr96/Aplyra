import { describe, it, expect, beforeEach } from 'vitest';
import { RegistrarUsuario } from '@application/use-cases/RegistrarUsuario.js';
import { InMemoryUsuarioRepository } from '@infrastructure/persistence/in-memory/InMemoryUsuarioRepository.js';
import { FakePasswordHasher } from './_fakes/FakePasswordHasher.js';
import { EmailInvalidoError } from '@domain/errors/EmailInvalidoError.js';
import { PasswordInvalidaError } from '@domain/errors/PasswordInvalidaError.js';
import { EmailYaRegistradoError } from '@domain/errors/EmailYaRegistradoError.js';
import { Email } from '@domain/value-objects/Email.js';

describe('RegistrarUsuario', () => {
  let usuarios: InMemoryUsuarioRepository;
  let hasher: FakePasswordHasher;
  let caso: RegistrarUsuario;

  beforeEach(() => {
    usuarios = new InMemoryUsuarioRepository();
    hasher = new FakePasswordHasher();
    caso = new RegistrarUsuario(usuarios, hasher);
  });

  it('crea el usuario y persiste el hash', async () => {
    const out = await caso.ejecutar({
      email: 'matos@example.com',
      nombre: 'Edgar Matos',
      password: 'ClaveSegura1',
    });
    expect(out.email).toBe('matos@example.com');
    expect(out.nombre).toBe('Edgar Matos');
    expect(out.usuarioId).toMatch(/^[0-9a-f-]{36}$/);

    const guardado = await usuarios.buscarPorEmail(Email.crear('matos@example.com'));
    expect(guardado?.passwordHash).toBe('fake-hash:ClaveSegura1');
    expect(guardado?.usosMesActual).toBe(0);
  });

  it('rechaza email inválido', async () => {
    await expect(
      caso.ejecutar({ email: 'no-es-email', nombre: 'X', password: 'ClaveSegura1' }),
    ).rejects.toThrow(EmailInvalidoError);
  });

  it('rechaza password débil', async () => {
    await expect(
      caso.ejecutar({ email: 'a@b.com', nombre: 'X', password: 'corta' }),
    ).rejects.toThrow(PasswordInvalidaError);
  });

  it('rechaza email ya registrado', async () => {
    await caso.ejecutar({
      email: 'a@b.com',
      nombre: 'Original',
      password: 'ClaveSegura1',
    });
    await expect(
      caso.ejecutar({ email: 'A@B.com', nombre: 'Otro', password: 'OtraClave1' }),
    ).rejects.toThrow(EmailYaRegistradoError);
  });
});
