import { Email } from '../../domain/value-objects/Email.js';
import { Password } from '../../domain/value-objects/Password.js';
import { CredencialesInvalidasError } from '../../domain/errors/CredencialesInvalidasError.js';
import { PasswordInvalidaError } from '../../domain/errors/PasswordInvalidaError.js';
import type { UsuarioRepository } from '../ports/UsuarioRepository.js';
import type { PasswordHasher } from '../ports/PasswordHasher.js';
import type { TokenGenerator } from '../ports/TokenGenerator.js';

export interface AutenticarUsuarioInput {
  email: string;
  password: string;
}

export interface AutenticarUsuarioOutput {
  token: string;
  usuario: { id: string; email: string; nombre: string };
}

export class AutenticarUsuario {
  constructor(
    private readonly usuarios: UsuarioRepository,
    private readonly hasher: PasswordHasher,
    private readonly tokens: TokenGenerator,
  ) {}

  async ejecutar(input: AutenticarUsuarioInput): Promise<AutenticarUsuarioOutput> {
    const email = Email.crear(input.email);
    const password = this.intentarConstruirPassword(input.password);

    const usuario = await this.usuarios.buscarPorEmail(email);
    if (!usuario) {
      throw new CredencialesInvalidasError();
    }

    const valida = await this.hasher.verificar(password, usuario.passwordHash);
    if (!valida) {
      throw new CredencialesInvalidasError();
    }

    return {
      token: this.tokens.generar(usuario.id),
      usuario: {
        id: usuario.id.valor(),
        email: usuario.email.valor(),
        nombre: usuario.nombre,
      },
    };
  }

  private intentarConstruirPassword(input: string): Password {
    try {
      return Password.crear(input);
    } catch (err) {
      if (err instanceof PasswordInvalidaError) {
        throw new CredencialesInvalidasError();
      }
      throw err;
    }
  }
}
