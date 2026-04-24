import { describe, it, expect } from 'vitest';
import { Email } from '@domain/value-objects/Email.js';
import { EmailInvalidoError } from '@domain/errors/EmailInvalidoError.js';

describe('Email', () => {
  it('acepta direcciones válidas', () => {
    expect(Email.crear('user@example.com').valor()).toBe('user@example.com');
    expect(Email.crear('a.b+tag@dominio.co').valor()).toBe('a.b+tag@dominio.co');
  });

  it('normaliza a minúsculas y recorta espacios', () => {
    expect(Email.crear('  User@Example.COM  ').valor()).toBe('user@example.com');
  });

  it.each([
    ['', 'vacío'],
    ['sin-arroba', 'sin @'],
    ['user@', 'sin dominio'],
    ['@dominio.com', 'sin local-part'],
    ['user@dominio', 'sin tld'],
    ['a b@c.com', 'espacios internos'],
  ])('rechaza email inválido: %s (%s)', (valor) => {
    expect(() => Email.crear(valor)).toThrow(EmailInvalidoError);
  });

  it('rechaza valores que no son string', () => {
    expect(() => Email.crear(123 as unknown as string)).toThrow(EmailInvalidoError);
  });

  it('equals compara por valor normalizado', () => {
    expect(Email.crear('A@B.com').equals(Email.crear('a@b.com'))).toBe(true);
    expect(Email.crear('a@b.com').equals(Email.crear('x@b.com'))).toBe(false);
  });
});
