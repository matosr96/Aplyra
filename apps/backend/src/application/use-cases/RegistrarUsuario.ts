import { Email } from '../../domain/value-objects/Email.js';
import { Password } from '../../domain/value-objects/Password.js';
import { Usuario } from '../../domain/entities/Usuario.js';
import { EmailYaRegistradoError } from '../../domain/errors/EmailYaRegistradoError.js';
import type { UsuarioRepository } from '../ports/UsuarioRepository.js';
import type { PasswordHasher } from '../ports/PasswordHasher.js';

export interface RegistrarUsuarioInput {
  email: string;
  nombre: string;
  password: string;
}

export interface RegistrarUsuarioOutput {
  usuarioId: string;
  email: string;
  nombre: string;
}

export class RegistrarUsuario {
  constructor(
    private readonly usuarios: UsuarioRepository,
    private readonly hasher: PasswordHasher,
    private readonly limiteMensualPorDefecto?: number,
  ) {}

  async ejecutar(input: RegistrarUsuarioInput): Promise<RegistrarUsuarioOutput> {
    const email = Email.crear(input.email);
    const password = Password.crear(input.password);

    if (await this.usuarios.existePorEmail(email)) {
      throw new EmailYaRegistradoError(email.valor());
    }

    const passwordHash = await this.hasher.hashear(password);
    const usuario = Usuario.crear({
      email,
      nombre: input.nombre,
      passwordHash,
      ...(this.limiteMensualPorDefecto !== undefined && {
        limiteUsoMensual: this.limiteMensualPorDefecto,
      }),
    });
    await this.usuarios.guardar(usuario);

    return {
      usuarioId: usuario.id.valor(),
      email: usuario.email.valor(),
      nombre: usuario.nombre,
    };
  }
}
