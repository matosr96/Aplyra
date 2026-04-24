import { UsuarioId } from '../../domain/value-objects/UsuarioId.js';
import { UsuarioNoEncontradoError } from '../../domain/errors/UsuarioNoEncontradoError.js';
import type { UsuarioRepository } from '../ports/UsuarioRepository.js';

export interface UsuarioActualOutput {
  id: string;
  email: string;
  nombre: string;
  usosMesActual: number;
  limiteMensual: number;
  fechaRegistro: string;
}

export class ObtenerUsuarioActual {
  constructor(private readonly usuarios: UsuarioRepository) {}

  async ejecutar(input: { usuarioId: string }): Promise<UsuarioActualOutput> {
    const usuario = await this.usuarios.buscarPorId(UsuarioId.desdeString(input.usuarioId));
    if (!usuario) throw new UsuarioNoEncontradoError(input.usuarioId);
    return {
      id: usuario.id.valor(),
      email: usuario.email.valor(),
      nombre: usuario.nombre,
      usosMesActual: usuario.usosMesActual,
      limiteMensual: usuario.limiteUsoMensual,
      fechaRegistro: usuario.fechaRegistro.toISOString(),
    };
  }
}
