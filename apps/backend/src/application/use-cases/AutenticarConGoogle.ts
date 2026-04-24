import { CredencialesInvalidasError } from '../../domain/errors/CredencialesInvalidasError.js';
import { Email } from '../../domain/value-objects/Email.js';
import { Usuario } from '../../domain/entities/Usuario.js';
import type { GoogleAuthVerifier } from '../ports/GoogleAuthVerifier.js';
import type { TokenGenerator } from '../ports/TokenGenerator.js';
import type { UsuarioRepository } from '../ports/UsuarioRepository.js';

export interface AutenticarConGoogleInput {
  idToken: string;
}

export interface AutenticarConGoogleOutput {
  token: string;
  usuario: { id: string; email: string; nombre: string };
}

const PREFIJO_GOOGLE = 'google-oauth';

export class AutenticarConGoogle {
  constructor(
    private readonly usuarios: UsuarioRepository,
    private readonly google: GoogleAuthVerifier,
    private readonly tokens: TokenGenerator,
  ) {}

  async ejecutar(input: AutenticarConGoogleInput): Promise<AutenticarConGoogleOutput> {
    if (!input.idToken) throw new CredencialesInvalidasError();
    const datos = await this.google.verificarIdToken(input.idToken);
    const email = Email.crear(datos.email);
    const usuario =
      (await this.usuarios.buscarPorEmail(email)) ?? (await this.crearUsuario(email, datos));
    return {
      token: this.tokens.generar(usuario.id),
      usuario: {
        id: usuario.id.valor(),
        email: usuario.email.valor(),
        nombre: usuario.nombre,
      },
    };
  }

  private async crearUsuario(
    email: Email,
    datos: { nombre: string; googleSub: string },
  ): Promise<Usuario> {
    const nombre =
      datos.nombre.trim().length >= 2 ? datos.nombre.trim() : email.valor().split('@')[0]!;
    const usuario = Usuario.crear({
      email,
      nombre,
      passwordHash: `${PREFIJO_GOOGLE}:${datos.googleSub}`,
    });
    await this.usuarios.guardar(usuario);
    return usuario;
  }
}
