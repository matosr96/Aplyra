import { describe, it, expect } from 'vitest';
import { BcryptPasswordHasher } from '@infrastructure/security/BcryptPasswordHasher.js';
import { JWTTokenGenerator } from '@infrastructure/security/JWTTokenGenerator.js';
import { Password } from '@domain/value-objects/Password.js';
import { UsuarioId } from '@domain/value-objects/UsuarioId.js';

describe('BcryptPasswordHasher', () => {
  const hasher = new BcryptPasswordHasher(4); // cost bajo para tests

  it('hashea y verifica el mismo password', async () => {
    const pwd = Password.crear('ClaveSegura1');
    const hash = await hasher.hashear(pwd);
    expect(hash).not.toBe('ClaveSegura1');
    expect(hash.startsWith('$2')).toBe(true);
    expect(await hasher.verificar(pwd, hash)).toBe(true);
  });

  it('rechaza password incorrecto', async () => {
    const hash = await hasher.hashear(Password.crear('ClaveSegura1'));
    expect(await hasher.verificar(Password.crear('OtroPassword2'), hash)).toBe(false);
  });
});

describe('JWTTokenGenerator', () => {
  const tokens = new JWTTokenGenerator({
    secret: 'super-secret-test-key-1234567890',
    expiresIn: '1h',
  });

  it('genera y verifica el mismo usuarioId', () => {
    const id = UsuarioId.generar();
    const token = tokens.generar(id);
    const recuperado = tokens.verificar(token);
    expect(recuperado?.equals(id)).toBe(true);
  });

  it('rechaza tokens manipulados', () => {
    const id = UsuarioId.generar();
    const token = tokens.generar(id) + 'tampered';
    expect(tokens.verificar(token)).toBeNull();
  });

  it('rechaza tokens firmados con otro secreto', () => {
    const otra = new JWTTokenGenerator({ secret: 'otra-clave-distinta', expiresIn: '1h' });
    const token = otra.generar(UsuarioId.generar());
    expect(tokens.verificar(token)).toBeNull();
  });
});
