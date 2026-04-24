import { OfertaTrabajo } from '../../../../domain/entities/OfertaTrabajo.js';
import { OfertaId } from '../../../../domain/value-objects/OfertaId.js';
import { UsuarioId } from '../../../../domain/value-objects/UsuarioId.js';

export interface OfertaTrabajoDoc {
  _id: string;
  usuarioId: string;
  titulo: string;
  empresa: string | null;
  descripcion: string;
  keywordsExtraidas: string[];
  fechaCaptura: Date;
}

export const OfertaTrabajoMapper = {
  toDocument(oferta: OfertaTrabajo): OfertaTrabajoDoc {
    return {
      _id: oferta.id.valor(),
      usuarioId: oferta.usuarioId.valor(),
      titulo: oferta.titulo,
      empresa: oferta.empresa,
      descripcion: oferta.descripcion,
      keywordsExtraidas: [...oferta.keywordsExtraidas],
      fechaCaptura: oferta.fechaCaptura,
    };
  },

  toDomain(doc: OfertaTrabajoDoc): OfertaTrabajo {
    return OfertaTrabajo.reconstituir({
      id: OfertaId.desdeString(doc._id),
      usuarioId: UsuarioId.desdeString(doc.usuarioId),
      titulo: doc.titulo,
      empresa: doc.empresa,
      descripcion: doc.descripcion,
      keywordsExtraidas: doc.keywordsExtraidas,
      fechaCaptura: doc.fechaCaptura,
    });
  },
};
