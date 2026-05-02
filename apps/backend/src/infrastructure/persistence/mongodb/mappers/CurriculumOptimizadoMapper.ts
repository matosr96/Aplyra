import { CurriculumOptimizado } from '../../../../domain/entities/CurriculumOptimizado.js';
import { CurriculumId } from '../../../../domain/value-objects/CurriculumId.js';
import { CurriculumOptimizadoId } from '../../../../domain/value-objects/CurriculumOptimizadoId.js';
import { MatchScore } from '../../../../domain/value-objects/MatchScore.js';
import { OfertaId } from '../../../../domain/value-objects/OfertaId.js';
import { Plantilla } from '../../../../domain/value-objects/Plantilla.js';
import { UsuarioId } from '../../../../domain/value-objects/UsuarioId.js';
import { ContenidoCVMapper, type ContenidoCVDoc } from './ContenidoCVMapper.js';
import type { AnalisisDetalladoPersistido } from '../../../../domain/entities/RegistroAnalisisMatch.js';
import type { ResumenCambios } from '../../../../domain/services/ComparadorCV.js';

export interface CurriculumOptimizadoDoc {
  _id: string;
  curriculumOrigenId: string;
  ofertaId: string;
  usuarioId: string;
  plantilla: string;
  contenidoOptimizado: ContenidoCVDoc;
  scoreOriginal: number;
  scoreOptimizado: number;
  version: number;
  fechaGeneracion: Date;
  analisisDetallado?: AnalisisDetalladoPersistido;
  resumenCambios?: ResumenCambios;
}

export const CurriculumOptimizadoMapper = {
  toDocument(cv: CurriculumOptimizado): CurriculumOptimizadoDoc {
    return {
      _id: cv.id.valor(),
      curriculumOrigenId: cv.curriculumOrigenId.valor(),
      ofertaId: cv.ofertaId.valor(),
      usuarioId: cv.usuarioId.valor(),
      plantilla: cv.plantilla.valor(),
      contenidoOptimizado: ContenidoCVMapper.toDocument(cv.contenidoOptimizado),
      scoreOriginal: cv.scoreOriginal.valor(),
      scoreOptimizado: cv.scoreOptimizado.valor(),
      version: cv.version,
      fechaGeneracion: cv.fechaGeneracion,
      ...(cv.analisisDetallado && { analisisDetallado: cv.analisisDetallado }),
      ...(cv.resumenCambios && { resumenCambios: cv.resumenCambios }),
    };
  },

  toDomain(doc: CurriculumOptimizadoDoc): CurriculumOptimizado {
    return CurriculumOptimizado.reconstituir({
      id: CurriculumOptimizadoId.desdeString(doc._id),
      curriculumOrigenId: CurriculumId.desdeString(doc.curriculumOrigenId),
      ofertaId: OfertaId.desdeString(doc.ofertaId),
      usuarioId: UsuarioId.desdeString(doc.usuarioId),
      plantilla: Plantilla.crear(doc.plantilla),
      contenidoOptimizado: ContenidoCVMapper.toDomain(doc.contenidoOptimizado),
      scoreOriginal: MatchScore.crear(doc.scoreOriginal),
      scoreOptimizado: MatchScore.crear(doc.scoreOptimizado),
      version: doc.version,
      fechaGeneracion: doc.fechaGeneracion,
      ...(doc.analisisDetallado && { analisisDetallado: doc.analisisDetallado }),
      ...(doc.resumenCambios && { resumenCambios: doc.resumenCambios }),
    });
  },
};
