import { NoAutorizadoError } from '../../domain/errors/NoAutorizadoError.js';
import type { DomainError } from '../../domain/errors/DomainError.js';
import type { UsuarioId } from '../../domain/value-objects/UsuarioId.js';

interface ConPropietario {
  usuarioId: { equals(otro: UsuarioId): boolean };
}

export function asegurarPropietario<T extends ConPropietario>(
  entidad: T | null,
  usuarioId: UsuarioId,
  noEncontrado: () => DomainError,
): T {
  if (!entidad) throw noEncontrado();
  if (!entidad.usuarioId.equals(usuarioId)) throw new NoAutorizadoError();
  return entidad;
}
