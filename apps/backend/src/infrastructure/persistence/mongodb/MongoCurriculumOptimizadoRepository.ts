import type { Collection, Db } from 'mongodb';
import type { CurriculumOptimizadoRepository } from '../../../application/ports/CurriculumOptimizadoRepository.js';
import type { CurriculumOptimizado } from '../../../domain/entities/CurriculumOptimizado.js';
import type { CurriculumOptimizadoId } from '../../../domain/value-objects/CurriculumOptimizadoId.js';
import type { UsuarioId } from '../../../domain/value-objects/UsuarioId.js';
import {
  CurriculumOptimizadoMapper,
  type CurriculumOptimizadoDoc,
} from './mappers/CurriculumOptimizadoMapper.js';

const COLECCION = 'curriculums_optimizados';

export class MongoCurriculumOptimizadoRepository implements CurriculumOptimizadoRepository {
  private readonly coleccion: Collection<CurriculumOptimizadoDoc>;

  constructor(db: Db) {
    this.coleccion = db.collection<CurriculumOptimizadoDoc>(COLECCION);
  }

  static async asegurarIndices(db: Db): Promise<void> {
    await db
      .collection<CurriculumOptimizadoDoc>(COLECCION)
      .createIndex({ usuarioId: 1, fechaGeneracion: -1 });
  }

  async guardar(cv: CurriculumOptimizado): Promise<void> {
    const doc = CurriculumOptimizadoMapper.toDocument(cv);
    await this.coleccion.updateOne({ _id: doc._id }, { $set: doc }, { upsert: true });
  }

  async buscarPorId(id: CurriculumOptimizadoId): Promise<CurriculumOptimizado | null> {
    const doc = await this.coleccion.findOne({ _id: id.valor() });
    return doc ? CurriculumOptimizadoMapper.toDomain(doc) : null;
  }

  async listarPorUsuario(usuarioId: UsuarioId): Promise<CurriculumOptimizado[]> {
    const docs = await this.coleccion
      .find({ usuarioId: usuarioId.valor() })
      .sort({ fechaGeneracion: -1 })
      .toArray();
    return docs.map(CurriculumOptimizadoMapper.toDomain);
  }

  async existeParaOferta(usuarioId: UsuarioId, ofertaId: OfertaId): Promise<boolean> {
    const cuenta = await this.coleccion.countDocuments(
      { usuarioId: usuarioId.valor(), ofertaId: ofertaId.valor() },
      { limit: 1 },
    );
    return cuenta > 0;
  }
}
