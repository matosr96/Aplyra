import { CredencialesInvalidasError } from '../../../domain/errors/CredencialesInvalidasError.js';
import type { FastifyReply, FastifyRequest } from 'fastify';
import type { TokenGenerator } from '../../../application/ports/TokenGenerator.js';

declare module 'fastify' {
  interface FastifyRequest {
    usuarioId?: string;
  }
}

export function crearAuthMiddleware(tokens: TokenGenerator) {
  return async function autenticar(request: FastifyRequest, _reply: FastifyReply): Promise<void> {
    const header = request.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      throw new CredencialesInvalidasError();
    }
    const token = header.slice('Bearer '.length).trim();
    const id = tokens.verificar(token);
    if (!id) {
      throw new CredencialesInvalidasError();
    }
    request.usuarioId = id.valor();
  };
}
