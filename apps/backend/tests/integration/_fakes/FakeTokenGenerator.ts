import type { TokenGenerator } from '@application/ports/TokenGenerator.js';
import { UsuarioId } from '@domain/value-objects/UsuarioId.js';

export class FakeTokenGenerator implements TokenGenerator {
  generar(usuarioId: UsuarioId): string {
    return `fake-token:${usuarioId.valor()}`;
  }

  verificar(token: string): UsuarioId | null {
    const prefijo = 'fake-token:';
    if (!token.startsWith(prefijo)) return null;
    try {
      return UsuarioId.desdeString(token.slice(prefijo.length));
    } catch {
      return null;
    }
  }
}
