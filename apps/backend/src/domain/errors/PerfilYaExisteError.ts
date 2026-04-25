import { DomainError } from './DomainError.js';

export class PerfilYaExisteError extends DomainError {
  constructor() {
    super(
      'PERFIL_YA_EXISTE',
      'El usuario ya tiene un perfil profesional. Edítalo en lugar de crear uno nuevo.',
    );
  }
}
