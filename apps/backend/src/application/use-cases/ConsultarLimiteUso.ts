import { UsuarioNoEncontradoError } from '../../domain/errors/UsuarioNoEncontradoError.js';
import { UsuarioId } from '../../domain/value-objects/UsuarioId.js';
import type { UsuarioRepository } from '../ports/UsuarioRepository.js';

export interface LimiteUsoOutput {
  usosMesActual: number;
  limiteMensual: number;
  puedeGenerar: boolean;
}

export class ConsultarLimiteUso {
  constructor(private readonly usuarios: UsuarioRepository) {}

  async ejecutar(input: { usuarioId: string }): Promise<LimiteUsoOutput> {
    const usuario = await this.usuarios.buscarPorId(UsuarioId.desdeString(input.usuarioId));
    if (!usuario) throw new UsuarioNoEncontradoError(input.usuarioId);
    return {
      usosMesActual: usuario.usosMesActual,
      limiteMensual: usuario.limiteUsoMensual,
      puedeGenerar: usuario.puedeGenerarOptimizacion(),
    };
  }
}
