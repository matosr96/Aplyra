import { Curriculum } from '../../domain/entities/Curriculum.js';
import { UsuarioNoEncontradoError } from '../../domain/errors/UsuarioNoEncontradoError.js';
import { UsuarioId } from '../../domain/value-objects/UsuarioId.js';
import type { CrearCurriculumInput } from '../../domain/entities/Curriculum.js';
import type { CurriculumRepository } from '../ports/CurriculumRepository.js';
import type { UsuarioRepository } from '../ports/UsuarioRepository.js';

export interface CrearCurriculumManualInput {
  usuarioId: string;
  datos: CrearCurriculumInput;
}

export interface CrearCurriculumManualOutput {
  curriculumId: string;
  titulo: string;
}

export class CrearCurriculumManual {
  constructor(
    private readonly usuarios: UsuarioRepository,
    private readonly curriculums: CurriculumRepository,
  ) {}

  async ejecutar(input: CrearCurriculumManualInput): Promise<CrearCurriculumManualOutput> {
    const usuarioId = UsuarioId.desdeString(input.usuarioId);
    const usuario = await this.usuarios.buscarPorId(usuarioId);
    if (!usuario) {
      throw new UsuarioNoEncontradoError(input.usuarioId);
    }

    const cv = Curriculum.crearManual(input.datos, usuarioId);
    await this.curriculums.guardar(cv);
    return { curriculumId: cv.id.valor(), titulo: cv.titulo };
  }
}
