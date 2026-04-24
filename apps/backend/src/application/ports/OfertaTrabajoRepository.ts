import type { OfertaTrabajo } from '../../domain/entities/OfertaTrabajo.js';
import type { OfertaId } from '../../domain/value-objects/OfertaId.js';
import type { UsuarioId } from '../../domain/value-objects/UsuarioId.js';

export interface OfertaTrabajoRepository {
  guardar(oferta: OfertaTrabajo): Promise<void>;
  buscarPorId(id: OfertaId): Promise<OfertaTrabajo | null>;
  listarPorUsuario(usuarioId: UsuarioId): Promise<OfertaTrabajo[]>;
}
