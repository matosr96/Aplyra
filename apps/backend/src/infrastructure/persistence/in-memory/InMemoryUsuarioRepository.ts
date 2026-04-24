import type { UsuarioRepository } from '../../../application/ports/UsuarioRepository.js';
import type { Email } from '../../../domain/value-objects/Email.js';
import type { UsuarioId } from '../../../domain/value-objects/UsuarioId.js';
import type { Usuario } from '../../../domain/entities/Usuario.js';

export class InMemoryUsuarioRepository implements UsuarioRepository {
  private readonly almacen = new Map<string, Usuario>();

  async guardar(usuario: Usuario): Promise<void> {
    this.almacen.set(usuario.id.valor(), usuario);
  }

  async buscarPorId(id: UsuarioId): Promise<Usuario | null> {
    return this.almacen.get(id.valor()) ?? null;
  }

  async buscarPorEmail(email: Email): Promise<Usuario | null> {
    for (const u of this.almacen.values()) {
      if (u.email.equals(email)) return u;
    }
    return null;
  }

  async existePorEmail(email: Email): Promise<boolean> {
    return (await this.buscarPorEmail(email)) !== null;
  }

  vaciar(): void {
    this.almacen.clear();
  }
}
