import type { Collection, Db } from 'mongodb';
import type { RegistroAnalisisMatchRepository } from '../../../application/ports/RegistroAnalisisMatchRepository.js';
import type { RegistroAnalisisMatch } from '../../../domain/entities/RegistroAnalisisMatch.js';
import type { RegistroAnalisisMatchId } from '../../../domain/value-objects/RegistroAnalisisMatchId.js';
import type { UsuarioId } from '../../../domain/value-objects/UsuarioId.js';
import {
  RegistroAnalisisMatchMapper,
  type RegistroAnalisisMatchDoc,
} from './mappers/RegistroAnalisisMatchMapper.js';

const COLECCION = 'registros_analisis_match';

export class MongoRegistroAnalisisMatchRepository implements RegistroAnalisisMatchRepository {
  private readonly coleccion: Collection<RegistroAnalisisMatchDoc>;

  constructor(db: Db) {
    this.coleccion = db.collection<RegistroAnalisisMatchDoc>(COLECCION);
  }

  static async asegurarIndices(db: Db): Promise<void> {
    const c = db.collection<RegistroAnalisisMatchDoc>(COLECCION);
    await c.createIndex({ usuarioId: 1, hashCV: 1, fechaCreacion: -1 });
    await c.createIndex({ usuarioId: 1, fechaCreacion: -1 });
  }

  async guardar(r: RegistroAnalisisMatch): Promise<void> {
    const doc = RegistroAnalisisMatchMapper.toDocument(r);
    await this.coleccion.updateOne({ _id: doc._id }, { $set: doc }, { upsert: true });
  }

  async buscarPorId(id: RegistroAnalisisMatchId): Promise<RegistroAnalisisMatch | null> {
    const doc = await this.coleccion.findOne({ _id: id.valor() });
    return doc ? RegistroAnalisisMatchMapper.toDomain(doc) : null;
  }

  async buscarCandidatosVigentes(
    usuarioId: UsuarioId,
    hashCV: string,
    edadMaxDias: number,
    ahora: Date = new Date(),
  ): Promise<RegistroAnalisisMatch[]> {
    const corte = new Date(ahora.getTime() - edadMaxDias * 24 * 60 * 60 * 1000);
    const docs = await this.coleccion
      .find({
        usuarioId: usuarioId.valor(),
        hashCV,
        fechaCreacion: { $gte: corte },
      })
      .sort({ fechaCreacion: -1 })
      .toArray();
    return docs.map(RegistroAnalisisMatchMapper.toDomain);
  }
}
