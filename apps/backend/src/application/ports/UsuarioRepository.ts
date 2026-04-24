import type { Email } from '../../domain/value-objects/Email.js';
import type { UsuarioId } from '../../domain/value-objects/UsuarioId.js';
import type { Usuario } from '../../domain/entities/Usuario.js';

export interface UsuarioRepository {
  guardar(usuario: Usuario): Promise<void>;
  buscarPorId(id: UsuarioId): Promise<Usuario | null>;
  buscarPorEmail(email: Email): Promise<Usuario | null>;
  existePorEmail(email: Email): Promise<boolean>;
}
