import type { OfertaTrabajoRepository } from '../../../application/ports/OfertaTrabajoRepository.js';
import type { OfertaTrabajo } from '../../../domain/entities/OfertaTrabajo.js';
import type { OfertaId } from '../../../domain/value-objects/OfertaId.js';
import type { UsuarioId } from '../../../domain/value-objects/UsuarioId.js';

export class InMemoryOfertaTrabajoRepository implements OfertaTrabajoRepository {
  private readonly almacen = new Map<string, OfertaTrabajo>();

  async guardar(oferta: OfertaTrabajo): Promise<void> {
    this.almacen.set(oferta.id.valor(), oferta);
  }

  async buscarPorId(id: OfertaId): Promise<OfertaTrabajo | null> {
    return this.almacen.get(id.valor()) ?? null;
  }

  async listarPorUsuario(usuarioId: UsuarioId): Promise<OfertaTrabajo[]> {
    return [...this.almacen.values()].filter((o) => o.usuarioId.equals(usuarioId));
  }

  vaciar(): void {
    this.almacen.clear();
  }
}
