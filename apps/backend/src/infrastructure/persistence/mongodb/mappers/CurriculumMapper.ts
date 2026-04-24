import { Curriculum } from '../../../../domain/entities/Curriculum.js';
import { CurriculumId } from '../../../../domain/value-objects/CurriculumId.js';
import { UsuarioId } from '../../../../domain/value-objects/UsuarioId.js';
import { ContenidoCVMapper, type ContenidoCVDoc } from './ContenidoCVMapper.js';

export interface CurriculumDoc {
  _id: string;
  usuarioId: string;
  titulo: string;
  contenido: ContenidoCVDoc;
  fechaCreacion: Date;
  fechaUltimaActualizacion: Date;
}

export const CurriculumMapper = {
  toDocument(cv: Curriculum): CurriculumDoc {
    return {
      _id: cv.id.valor(),
      usuarioId: cv.usuarioId.valor(),
      titulo: cv.titulo,
      contenido: ContenidoCVMapper.toDocument(cv.contenido),
      fechaCreacion: cv.fechaCreacion,
      fechaUltimaActualizacion: cv.fechaUltimaActualizacion,
    };
  },

  toDomain(doc: CurriculumDoc): Curriculum {
    const contenido = ContenidoCVMapper.toDomain(doc.contenido);
    return Curriculum.reconstituir({
      id: CurriculumId.desdeString(doc._id),
      usuarioId: UsuarioId.desdeString(doc.usuarioId),
      titulo: doc.titulo,
      datosPersonales: contenido.datosPersonales,
      experiencias: [...contenido.experiencias],
      educacion: [...contenido.educacion],
      habilidades: [...contenido.habilidades],
      idiomas: [...contenido.idiomas],
      certificaciones: [...contenido.certificaciones],
      fechaCreacion: doc.fechaCreacion,
      fechaUltimaActualizacion: doc.fechaUltimaActualizacion,
    });
  },
};
