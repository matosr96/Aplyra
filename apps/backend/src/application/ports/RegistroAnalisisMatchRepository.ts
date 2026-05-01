import type { RegistroAnalisisMatch } from '../../domain/entities/RegistroAnalisisMatch.js';
import type { RegistroAnalisisMatchId } from '../../domain/value-objects/RegistroAnalisisMatchId.js';
import type { UsuarioId } from '../../domain/value-objects/UsuarioId.js';

export interface RegistroAnalisisMatchRepository {
  guardar(registro: RegistroAnalisisMatch): Promise<void>;
  buscarPorId(id: RegistroAnalisisMatchId): Promise<RegistroAnalisisMatch | null>;
  buscarCandidatosVigentes(
    usuarioId: UsuarioId,
    hashCV: string,
    edadMaxDias: number,
    ahora?: Date,
  ): Promise<RegistroAnalisisMatch[]>;
}
