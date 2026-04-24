import { UsuarioId } from '../../domain/value-objects/UsuarioId.js';
import type { CurriculumRepository } from '../ports/CurriculumRepository.js';

export interface ItemCurriculum {
  curriculumId: string;
  titulo: string;
  fechaCreacion: string;
  fechaUltimaActualizacion: string;
  experiencias: number;
  educacion: number;
  habilidades: number;
}

export class ListarCurriculums {
  constructor(private readonly curriculums: CurriculumRepository) {}

  async ejecutar(input: { usuarioId: string }): Promise<ItemCurriculum[]> {
    const lista = await this.curriculums.listarPorUsuario(UsuarioId.desdeString(input.usuarioId));
    return lista.map((cv) => ({
      curriculumId: cv.id.valor(),
      titulo: cv.titulo,
      fechaCreacion: cv.fechaCreacion.toISOString(),
      fechaUltimaActualizacion: cv.fechaUltimaActualizacion.toISOString(),
      experiencias: cv.experiencias.length,
      educacion: cv.educacion.length,
      habilidades: cv.habilidades.length,
    }));
  }
}
