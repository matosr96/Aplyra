import jwt from 'jsonwebtoken';
import { UsuarioId } from '../../domain/value-objects/UsuarioId.js';
import type { TokenGenerator } from '../../application/ports/TokenGenerator.js';

export interface JWTConfig {
  secret: string;
  expiresIn: string;
}

interface Payload {
  sub: string;
}

export class JWTTokenGenerator implements TokenGenerator {
  constructor(private readonly config: JWTConfig) {}

  generar(usuarioId: UsuarioId): string {
    const payload: Payload = { sub: usuarioId.valor() };
    const opciones: jwt.SignOptions = {
      expiresIn: this.config.expiresIn as NonNullable<jwt.SignOptions['expiresIn']>,
    };
    return jwt.sign(payload, this.config.secret, opciones);
  }

  verificar(token: string): UsuarioId | null {
    try {
      const decoded = jwt.verify(token, this.config.secret) as Payload;
      return UsuarioId.desdeString(decoded.sub);
    } catch {
      return null;
    }
  }
}
