import { DomainError } from './DomainError.js';

export class UsuarioNoEncontradoError extends DomainError {
  readonly usuarioId: string;

  constructor(usuarioId: string) {
    super('USUARIO_NO_ENCONTRADO', `Usuario con id ${usuarioId} no existe.`);
    this.usuarioId = usuarioId;
  }
}
