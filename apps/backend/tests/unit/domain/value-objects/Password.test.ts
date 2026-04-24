import { describe, it, expect } from 'vitest';
import { Password } from '@domain/value-objects/Password.js';
import { PasswordInvalidaError } from '@domain/errors/PasswordInvalidaError.js';

describe('Password', () => {
  it('acepta contraseñas que cumplen todos los criterios', () => {
    expect(Password.crear('Aa12abcd').valor()).toBe('Aa12abcd');
  });

  it('rechaza contraseñas menores a 8 caracteres', () => {
    expect(() => Password.crear('Aa1')).toThrow(PasswordInvalidaError);
  });

  it('rechaza contraseñas sin mayúscula', () => {
    expect(() => Password.crear('abcdef12')).toThrow(/mayúscula/);
  });

  it('rechaza contraseñas sin número', () => {
    expect(() => Password.crear('Abcdefgh')).toThrow(/número/);
  });

  it('rechaza valores no-string', () => {
    expect(() => Password.crear(12345678 as unknown as string)).toThrow(PasswordInvalidaError);
  });
});
