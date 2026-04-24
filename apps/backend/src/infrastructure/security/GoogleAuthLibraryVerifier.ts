import { OAuth2Client } from 'google-auth-library';
import { CredencialesInvalidasError } from '../../domain/errors/CredencialesInvalidasError.js';
import type {
  DatosUsuarioGoogle,
  GoogleAuthVerifier,
} from '../../application/ports/GoogleAuthVerifier.js';

export class GoogleAuthLibraryVerifier implements GoogleAuthVerifier {
  private readonly client: OAuth2Client;

  constructor(private readonly clientId: string) {
    this.client = new OAuth2Client(clientId);
  }

  async verificarIdToken(idToken: string): Promise<DatosUsuarioGoogle> {
    try {
      const ticket = await this.client.verifyIdToken({
        idToken,
        audience: this.clientId,
      });
      const payload = ticket.getPayload();
      if (!payload?.email || !payload.sub) {
        throw new CredencialesInvalidasError();
      }
      return {
        email: payload.email,
        nombre: payload.name ?? payload.email.split('@')[0] ?? 'Usuario',
        googleSub: payload.sub,
      };
    } catch (err) {
      if (err instanceof CredencialesInvalidasError) throw err;
      throw new CredencialesInvalidasError();
    }
  }
}
