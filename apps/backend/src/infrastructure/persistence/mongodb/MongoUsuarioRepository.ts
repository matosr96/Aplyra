import type { Collection, Db } from 'mongodb';
import type { UsuarioRepository } from '../../../application/ports/UsuarioRepository.js';
import type { Email } from '../../../domain/value-objects/Email.js';
import type { Usuario } from '../../../domain/entities/Usuario.js';
import type { UsuarioId } from '../../../domain/value-objects/UsuarioId.js';
import { UsuarioMapper, type UsuarioDoc } from './mappers/UsuarioMapper.js';

const COLECCION = 'usuarios';

export class MongoUsuarioRepository implements UsuarioRepository {
  private readonly coleccion: Collection<UsuarioDoc>;

  constructor(db: Db) {
    this.coleccion = db.collection<UsuarioDoc>(COLECCION);
  }

  static async asegurarIndices(db: Db): Promise<void> {
    await db.collection<UsuarioDoc>(COLECCION).createIndex({ email: 1 }, { unique: true });
  }

  async guardar(usuario: Usuario): Promise<void> {
    const doc = UsuarioMapper.toDocument(usuario);
    await this.coleccion.updateOne({ _id: doc._id }, { $set: doc }, { upsert: true });
  }

  async buscarPorId(id: UsuarioId): Promise<Usuario | null> {
    const doc = await this.coleccion.findOne({ _id: id.valor() });
    return doc ? UsuarioMapper.toDomain(doc) : null;
  }

  async buscarPorEmail(email: Email): Promise<Usuario | null> {
    const doc = await this.coleccion.findOne({ email: email.valor() });
    return doc ? UsuarioMapper.toDomain(doc) : null;
  }

  async existePorEmail(email: Email): Promise<boolean> {
    const cuenta = await this.coleccion.countDocuments({ email: email.valor() }, { limit: 1 });
    return cuenta > 0;
  }
}
