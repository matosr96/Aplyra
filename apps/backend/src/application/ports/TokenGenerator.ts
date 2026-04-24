import type { UsuarioId } from '../../domain/value-objects/UsuarioId.js';

export interface TokenGenerator {
  generar(usuarioId: UsuarioId): string;
  verificar(token: string): UsuarioId | null;
}
