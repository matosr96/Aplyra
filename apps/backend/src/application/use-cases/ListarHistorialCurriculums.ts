import { UsuarioId } from '../../domain/value-objects/UsuarioId.js';
import type { CurriculumOptimizadoRepository } from '../ports/CurriculumOptimizadoRepository.js';

export interface ItemHistorial {
  curriculumOptimizadoId: string;
  curriculumOrigenId: string;
  ofertaId: string;
  scoreOriginal: number;
  scoreOptimizado: number;
  mejoraPct: number;
  fechaGeneracion: string;
}

export class ListarHistorialCurriculums {
  constructor(private readonly optimizados: CurriculumOptimizadoRepository) {}

  async ejecutar(input: { usuarioId: string }): Promise<ItemHistorial[]> {
    const lista = await this.optimizados.listarPorUsuario(UsuarioId.desdeString(input.usuarioId));
    return lista.map((cv) => ({
      curriculumOptimizadoId: cv.id.valor(),
      curriculumOrigenId: cv.curriculumOrigenId.valor(),
      ofertaId: cv.ofertaId.valor(),
      scoreOriginal: cv.scoreOriginal.valor(),
      scoreOptimizado: cv.scoreOptimizado.valor(),
      mejoraPct: cv.obtenerMejoraPct(),
      fechaGeneracion: cv.fechaGeneracion.toISOString(),
    }));
  }
}
