import { describe, it, expect } from 'vitest';
import {
  DomainError,
  EmailInvalidoError,
  PasswordInvalidaError,
  MatchScoreInvalidoError,
  IdInvalidoError,
  LimiteUsoExcedidoError,
  OfertaInsuficienteError,
  CurriculumInvalidoError,
  UsuarioNoEncontradoError,
  CurriculumNoEncontradoError,
  CredencialesInvalidasError,
  EmailYaRegistradoError,
  NoAutorizadoError,
} from '@domain/errors/index.js';

describe('DomainError jerarquía', () => {
  it('todos los errores extienden de DomainError y Error', () => {
    const errores: DomainError[] = [
      new EmailInvalidoError('x'),
      new PasswordInvalidaError('muy corta'),
      new MatchScoreInvalidoError(150),
      new IdInvalidoError('UsuarioId', 'no-uuid'),
      new LimiteUsoExcedidoError(1, 1),
      new OfertaInsuficienteError(10, 100),
      new CurriculumInvalidoError(['problema']),
      new UsuarioNoEncontradoError('uuid-x'),
      new CurriculumNoEncontradoError('uuid-y'),
      new CredencialesInvalidasError(),
      new EmailYaRegistradoError('a@b.com'),
      new NoAutorizadoError(),
    ];
    for (const err of errores) {
      expect(err).toBeInstanceOf(DomainError);
      expect(err).toBeInstanceOf(Error);
      expect(err.codigo).toMatch(/^[A-Z_]+$/);
      expect(err.message.length).toBeGreaterThan(0);
    }
  });

  it('cada error expone su nombre de clase', () => {
    expect(new EmailInvalidoError('x').name).toBe('EmailInvalidoError');
    expect(new CredencialesInvalidasError().name).toBe('CredencialesInvalidasError');
  });

  it('EmailInvalidoError conserva el valor recibido', () => {
    const err = new EmailInvalidoError('mal');
    expect(err.emailRecibido).toBe('mal');
    expect(err.codigo).toBe('EMAIL_INVALIDO');
  });

  it('LimiteUsoExcedidoError conserva contadores', () => {
    const err = new LimiteUsoExcedidoError(3, 1);
    expect(err.usosActuales).toBe(3);
    expect(err.limite).toBe(1);
  });

  it('OfertaInsuficienteError conserva los contadores de palabras', () => {
    const err = new OfertaInsuficienteError(42, 100);
    expect(err.palabrasRecibidas).toBe(42);
    expect(err.minimo).toBe(100);
  });

  it('CurriculumInvalidoError devuelve problemas inmutables', () => {
    const problemas = ['a', 'b'];
    const err = new CurriculumInvalidoError(problemas);
    expect(err.problemas).toEqual(['a', 'b']);
    problemas.push('c');
    expect(err.problemas).toEqual(['a', 'b']);
  });

  it('NoAutorizadoError acepta detalle custom o usa default', () => {
    expect(new NoAutorizadoError().message).toMatch(/permisos/);
    expect(new NoAutorizadoError('detalle X').message).toBe('detalle X');
  });
});
