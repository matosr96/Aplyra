import { Email } from '../../../../domain/value-objects/Email.js';
import { Usuario } from '../../../../domain/entities/Usuario.js';
import { UsuarioId } from '../../../../domain/value-objects/UsuarioId.js';

export interface UsuarioDoc {
  _id: string;
  email: string;
  nombre: string;
  passwordHash: string;
  fechaRegistro: Date;
  limiteUsoMensual: number;
  usosMesActual: number;
  mesActualReferencia: string;
}

export const UsuarioMapper = {
  toDocument(usuario: Usuario): UsuarioDoc {
    return {
      _id: usuario.id.valor(),
      email: usuario.email.valor(),
      nombre: usuario.nombre,
      passwordHash: usuario.passwordHash,
      fechaRegistro: usuario.fechaRegistro,
      limiteUsoMensual: usuario.limiteUsoMensual,
      usosMesActual: usuario.usosMesActual,
      mesActualReferencia: usuario.mesActualReferencia,
    };
  },

  toDomain(doc: UsuarioDoc): Usuario {
    return Usuario.reconstituir({
      id: UsuarioId.desdeString(doc._id),
      email: Email.crear(doc.email),
      nombre: doc.nombre,
      passwordHash: doc.passwordHash,
      fechaRegistro: doc.fechaRegistro,
      limiteUsoMensual: doc.limiteUsoMensual,
      usosMesActual: doc.usosMesActual,
      mesActualReferencia: doc.mesActualReferencia,
    });
  },
};
