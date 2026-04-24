import type { Collection, Db } from 'mongodb';
import type { OfertaTrabajoRepository } from '../../../application/ports/OfertaTrabajoRepository.js';
import type { OfertaTrabajo } from '../../../domain/entities/OfertaTrabajo.js';
import type { OfertaId } from '../../../domain/value-objects/OfertaId.js';
import type { UsuarioId } from '../../../domain/value-objects/UsuarioId.js';
import { OfertaTrabajoMapper, type OfertaTrabajoDoc } from './mappers/OfertaTrabajoMapper.js';

const COLECCION = 'ofertas';

export class MongoOfertaTrabajoRepository implements OfertaTrabajoRepository {
  private readonly coleccion: Collection<OfertaTrabajoDoc>;

  constructor(db: Db) {
    this.coleccion = db.collection<OfertaTrabajoDoc>(COLECCION);
  }

  static async asegurarIndices(db: Db): Promise<void> {
    await db
      .collection<OfertaTrabajoDoc>(COLECCION)
      .createIndex({ usuarioId: 1, fechaCaptura: -1 });
  }

  async guardar(oferta: OfertaTrabajo): Promise<void> {
    const doc = OfertaTrabajoMapper.toDocument(oferta);
    await this.coleccion.updateOne({ _id: doc._id }, { $set: doc }, { upsert: true });
  }

  async buscarPorId(id: OfertaId): Promise<OfertaTrabajo | null> {
    const doc = await this.coleccion.findOne({ _id: id.valor() });
    return doc ? OfertaTrabajoMapper.toDomain(doc) : null;
  }

  async listarPorUsuario(usuarioId: UsuarioId): Promise<OfertaTrabajo[]> {
    const docs = await this.coleccion
      .find({ usuarioId: usuarioId.valor() })
      .sort({ fechaCaptura: -1 })
      .toArray();
    return docs.map(OfertaTrabajoMapper.toDomain);
  }
}
