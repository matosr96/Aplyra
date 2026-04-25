import { Curriculum } from '../../domain/entities/Curriculum.js';
import { UsuarioId } from '../../domain/value-objects/UsuarioId.js';
import { UsuarioNoEncontradoError } from '../../domain/errors/UsuarioNoEncontradoError.js';
import type { CrearCurriculumInput } from '../../domain/entities/Curriculum.js';
import type { CurriculumRepository } from '../ports/CurriculumRepository.js';
import type { UsuarioRepository } from '../ports/UsuarioRepository.js';

export interface GuardarPerfilInput {
  usuarioId: string;
  datos: CrearCurriculumInput;
}

export interface GuardarPerfilOutput {
  curriculumId: string;
  titulo: string;
  creadoAhora: boolean;
}

/**
 * Upsert del perfil único del usuario. Si ya existe, lo reemplaza por completo
 * (manteniendo id y fechaCreacion). Si no, crea el primero. Garantiza la regla
 * "un perfil por usuario" sin necesidad de error específico.
 */
export class GuardarPerfil {
  constructor(
    private readonly usuarios: UsuarioRepository,
    private readonly curriculums: CurriculumRepository,
  ) {}

  async ejecutar(input: GuardarPerfilInput): Promise<GuardarPerfilOutput> {
    const usuarioId = UsuarioId.desdeString(input.usuarioId);
    const usuario = await this.usuarios.buscarPorId(usuarioId);
    if (!usuario) throw new UsuarioNoEncontradoError(input.usuarioId);

    const existentes = await this.curriculums.listarPorUsuario(usuarioId);
    const ahora = new Date();

    if (existentes[0]) {
      const previo = existentes[0];
      const reemplazo = Curriculum.reconstituir({
        ...input.datos,
        id: previo.id,
        usuarioId,
        fechaCreacion: previo.fechaCreacion,
        fechaUltimaActualizacion: ahora,
      });
      await this.curriculums.guardar(reemplazo);
      return { curriculumId: reemplazo.id.valor(), titulo: reemplazo.titulo, creadoAhora: false };
    }

    const cv = Curriculum.crearManual(input.datos, usuarioId, ahora);
    await this.curriculums.guardar(cv);
    return { curriculumId: cv.id.valor(), titulo: cv.titulo, creadoAhora: true };
  }
}
