import type { RegistroAnalisisMatchRepository } from '../../../application/ports/RegistroAnalisisMatchRepository.js';
import type { RegistroAnalisisMatch } from '../../../domain/entities/RegistroAnalisisMatch.js';
import type { RegistroAnalisisMatchId } from '../../../domain/value-objects/RegistroAnalisisMatchId.js';
import type { UsuarioId } from '../../../domain/value-objects/UsuarioId.js';

export class InMemoryRegistroAnalisisMatchRepository implements RegistroAnalisisMatchRepository {
  private readonly almacen = new Map<string, RegistroAnalisisMatch>();

  async guardar(registro: RegistroAnalisisMatch): Promise<void> {
    this.almacen.set(registro.id.valor(), registro);
  }

  async buscarPorId(id: RegistroAnalisisMatchId): Promise<RegistroAnalisisMatch | null> {
    return this.almacen.get(id.valor()) ?? null;
  }

  async buscarCandidatosVigentes(
    usuarioId: UsuarioId,
    hashCV: string,
    edadMaxDias: number,
    ahora: Date = new Date(),
  ): Promise<RegistroAnalisisMatch[]> {
    const corte = ahora.getTime() - edadMaxDias * 24 * 60 * 60 * 1000;
    return [...this.almacen.values()].filter(
      (r) =>
        r.usuarioId.equals(usuarioId) && r.hashCV === hashCV && r.fechaCreacion.getTime() >= corte,
    );
  }

  vaciar(): void {
    this.almacen.clear();
  }
}
