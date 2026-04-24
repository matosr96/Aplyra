import { Curriculum } from '../../domain/entities/Curriculum.js';
import { UsuarioNoEncontradoError } from '../../domain/errors/UsuarioNoEncontradoError.js';
import { UsuarioId } from '../../domain/value-objects/UsuarioId.js';
import { FormatoNoSoportadoError } from '../errors/FormatoNoSoportadoError.js';
import type { ArchivoBuffer, CVParser } from '../ports/CVParser.js';
import type { CurriculumRepository } from '../ports/CurriculumRepository.js';
import type { UsuarioRepository } from '../ports/UsuarioRepository.js';

export interface SubirCurriculumInput {
  usuarioId: string;
  titulo: string;
  archivo: ArchivoBuffer;
}

export interface SubirCurriculumOutput {
  curriculumId: string;
  titulo: string;
  experiencias: number;
  educacion: number;
  habilidades: number;
}

export class SubirCurriculum {
  constructor(
    private readonly usuarios: UsuarioRepository,
    private readonly curriculums: CurriculumRepository,
    private readonly parser: CVParser,
  ) {}

  async ejecutar(input: SubirCurriculumInput): Promise<SubirCurriculumOutput> {
    if (!this.parser.soportaFormato(input.archivo.mimeType)) {
      throw new FormatoNoSoportadoError(input.archivo.mimeType);
    }

    const usuarioId = UsuarioId.desdeString(input.usuarioId);
    const usuario = await this.usuarios.buscarPorId(usuarioId);
    if (!usuario) {
      throw new UsuarioNoEncontradoError(input.usuarioId);
    }

    const datos = await this.parser.parsear(input.archivo);
    const cv = Curriculum.crearDesdeParser({ ...datos, titulo: input.titulo }, usuarioId);
    await this.curriculums.guardar(cv);

    return {
      curriculumId: cv.id.valor(),
      titulo: cv.titulo,
      experiencias: cv.experiencias.length,
      educacion: cv.educacion.length,
      habilidades: cv.habilidades.length,
    };
  }
}
