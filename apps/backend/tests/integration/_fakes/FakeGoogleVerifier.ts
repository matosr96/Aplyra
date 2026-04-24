import type {
  DatosUsuarioGoogle,
  GoogleAuthVerifier,
} from '@application/ports/GoogleAuthVerifier.js';
import { CredencialesInvalidasError } from '@domain/errors/CredencialesInvalidasError.js';

export class FakeGoogleVerifier implements GoogleAuthVerifier {
  llamadas: string[] = [];

  constructor(private readonly tabla: Record<string, DatosUsuarioGoogle>) {}

  async verificarIdToken(idToken: string): Promise<DatosUsuarioGoogle> {
    this.llamadas.push(idToken);
    const datos = this.tabla[idToken];
    if (!datos) throw new CredencialesInvalidasError();
    return datos;
  }
}
