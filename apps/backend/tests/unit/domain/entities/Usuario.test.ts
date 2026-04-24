import { describe, it, expect } from 'vitest';
import { Usuario } from '@domain/entities/Usuario.js';
import { Email } from '@domain/value-objects/Email.js';
import { UsuarioId } from '@domain/value-objects/UsuarioId.js';

const email = Email.crear('user@example.com');
const fechaEnero = new Date('2026-01-15T10:00:00Z');
const fechaFebrero = new Date('2026-02-01T10:00:00Z');

function nuevoUsuario(overrides: { limite?: number; nombre?: string } = {}): Usuario {
  const base = {
    email,
    nombre: overrides.nombre ?? 'Matos Rodríguez',
    passwordHash: 'hash:xxx',
  };
  return Usuario.crear(
    overrides.limite === undefined ? base : { ...base, limiteUsoMensual: overrides.limite },
    fechaEnero,
  );
}

describe('Usuario.crear', () => {
  it('asigna id, fechaRegistro, mes referencia y contadores en cero', () => {
    const u = nuevoUsuario();
    expect(u.id).toBeInstanceOf(UsuarioId);
    expect(u.fechaRegistro).toEqual(fechaEnero);
    expect(u.mesActualReferencia).toBe('2026-01');
    expect(u.usosMesActual).toBe(0);
    expect(u.limiteUsoMensual).toBe(1);
  });

  it('rechaza nombre menor a 2 caracteres', () => {
    expect(() => nuevoUsuario({ nombre: 'A' })).toThrow();
  });

  it('rechaza limiteUsoMensual negativo', () => {
    expect(() => nuevoUsuario({ limite: -1 })).toThrow();
  });
});

describe('Usuario.cambiarNombre', () => {
  it('actualiza el nombre validando longitud', () => {
    const u = nuevoUsuario();
    u.cambiarNombre('Edgar Matos');
    expect(u.nombre).toBe('Edgar Matos');
    expect(() => u.cambiarNombre('A')).toThrow();
  });
});

describe('Usuario.puedeGenerarOptimizacion / registrarUso', () => {
  it('puede generar mientras no se exceda el límite', () => {
    const u = nuevoUsuario({ limite: 2 });
    expect(u.puedeGenerarOptimizacion(fechaEnero)).toBe(true);
    u.registrarUso(fechaEnero);
    expect(u.puedeGenerarOptimizacion(fechaEnero)).toBe(true);
    u.registrarUso(fechaEnero);
    expect(u.puedeGenerarOptimizacion(fechaEnero)).toBe(false);
  });

  it('al cambiar de mes el contador se resetea', () => {
    const u = nuevoUsuario({ limite: 1 });
    u.registrarUso(fechaEnero);
    expect(u.puedeGenerarOptimizacion(fechaEnero)).toBe(false);
    expect(u.puedeGenerarOptimizacion(fechaFebrero)).toBe(true);
    u.registrarUso(fechaFebrero);
    expect(u.usosMesActual).toBe(1);
    expect(u.mesActualReferencia).toBe('2026-02');
  });
});

describe('Usuario.reconstituir', () => {
  it('reconstruye desde estado persistido y respeta invariantes', () => {
    const id = UsuarioId.generar();
    const u = Usuario.reconstituir({
      id,
      email,
      nombre: 'Persistido',
      passwordHash: 'h',
      fechaRegistro: fechaEnero,
      limiteUsoMensual: 5,
      usosMesActual: 3,
      mesActualReferencia: '2026-01',
    });
    expect(u.id.equals(id)).toBe(true);
    expect(u.usosMesActual).toBe(3);
  });

  it('rechaza limiteUsoMensual negativo en reconstitución', () => {
    expect(() =>
      Usuario.reconstituir({
        id: UsuarioId.generar(),
        email,
        nombre: 'X',
        passwordHash: 'h',
        fechaRegistro: fechaEnero,
        limiteUsoMensual: -1,
        usosMesActual: 0,
        mesActualReferencia: '2026-01',
      }),
    ).toThrow();
  });
});
