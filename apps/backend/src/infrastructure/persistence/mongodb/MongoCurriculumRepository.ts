import type { Collection, Db } from 'mongodb';
import type { CurriculumRepository } from '../../../application/ports/CurriculumRepository.js';
import type { Curriculum } from '../../../domain/entities/Curriculum.js';
import type { CurriculumId } from '../../../domain/value-objects/CurriculumId.js';
import type { UsuarioId } from '../../../domain/value-objects/UsuarioId.js';
import { CurriculumMapper, type CurriculumDoc } from './mappers/CurriculumMapper.js';

const COLECCION = 'curriculums';

export class MongoCurriculumRepository implements CurriculumRepository {
  private readonly coleccion: Collection<CurriculumDoc>;

  constructor(db: Db) {
    this.coleccion = db.collection<CurriculumDoc>(COLECCION);
  }

  static async asegurarIndices(db: Db): Promise<void> {
    await db.collection<CurriculumDoc>(COLECCION).createIndex({ usuarioId: 1, fechaCreacion: -1 });
  }

  async guardar(cv: Curriculum): Promise<void> {
    const doc = CurriculumMapper.toDocument(cv);
    await this.coleccion.updateOne({ _id: doc._id }, { $set: doc }, { upsert: true });
  }

  async buscarPorId(id: CurriculumId): Promise<Curriculum | null> {
    const doc = await this.coleccion.findOne({ _id: id.valor() });
    return doc ? CurriculumMapper.toDomain(doc) : null;
  }

  async listarPorUsuario(usuarioId: UsuarioId): Promise<Curriculum[]> {
    const docs = await this.coleccion
      .find({ usuarioId: usuarioId.valor() })
      .sort({ fechaCreacion: -1 })
      .toArray();
    return docs.map(CurriculumMapper.toDomain);
  }

  async eliminar(id: CurriculumId): Promise<void> {
    await this.coleccion.deleteOne({ _id: id.valor() });
  }
}
