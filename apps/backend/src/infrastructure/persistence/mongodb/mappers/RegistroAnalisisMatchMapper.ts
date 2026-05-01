import { RegistroAnalisisMatch } from '../../../../domain/entities/RegistroAnalisisMatch.js';
import { CurriculumId } from '../../../../domain/value-objects/CurriculumId.js';
import { OfertaId } from '../../../../domain/value-objects/OfertaId.js';
import { RegistroAnalisisMatchId } from '../../../../domain/value-objects/RegistroAnalisisMatchId.js';
import { UsuarioId } from '../../../../domain/value-objects/UsuarioId.js';
import type {
  AnalisisBasePersistido,
  AnalisisDetalladoPersistido,
} from '../../../../domain/entities/RegistroAnalisisMatch.js';

export interface RegistroAnalisisMatchDoc {
  _id: string;
  usuarioId: string;
  curriculumId: string;
  hashCV: string;
  ofertaIdOriginal: string;
  tituloOferta: string;
  keywordsOferta: string[];
  analisisBase: AnalisisBasePersistido;
  analisisDetallado: AnalisisDetalladoPersistido;
  fechaCreacion: Date;
  fechaUltimoUso: Date;
  conteoReusos: number;
}

export const RegistroAnalisisMatchMapper = {
  toDocument(r: RegistroAnalisisMatch): RegistroAnalisisMatchDoc {
    return {
      _id: r.id.valor(),
      usuarioId: r.usuarioId.valor(),
      curriculumId: r.curriculumId.valor(),
      hashCV: r.hashCV,
      ofertaIdOriginal: r.ofertaIdOriginal.valor(),
      tituloOferta: r.tituloOferta,
      keywordsOferta: [...r.keywordsOferta],
      analisisBase: {
        score: r.analisisBase.score,
        keywordsEncontradas: [...r.analisisBase.keywordsEncontradas],
        keywordsFaltantes: [...r.analisisBase.keywordsFaltantes],
        sugerenciasPorSeccion: Object.fromEntries(
          Object.entries(r.analisisBase.sugerenciasPorSeccion).map(([k, v]) => [k, [...v]]),
        ),
      },
      analisisDetallado: r.analisisDetallado,
      fechaCreacion: r.fechaCreacion,
      fechaUltimoUso: r.fechaUltimoUso,
      conteoReusos: r.conteoReusos,
    };
  },

  toDomain(doc: RegistroAnalisisMatchDoc): RegistroAnalisisMatch {
    return RegistroAnalisisMatch.reconstituir({
      id: RegistroAnalisisMatchId.desdeString(doc._id),
      usuarioId: UsuarioId.desdeString(doc.usuarioId),
      curriculumId: CurriculumId.desdeString(doc.curriculumId),
      hashCV: doc.hashCV,
      ofertaIdOriginal: OfertaId.desdeString(doc.ofertaIdOriginal),
      tituloOferta: doc.tituloOferta,
      keywordsOferta: doc.keywordsOferta,
      analisisBase: doc.analisisBase,
      analisisDetallado: doc.analisisDetallado,
      fechaCreacion: doc.fechaCreacion,
      fechaUltimoUso: doc.fechaUltimoUso,
      conteoReusos: doc.conteoReusos,
    });
  },
};
