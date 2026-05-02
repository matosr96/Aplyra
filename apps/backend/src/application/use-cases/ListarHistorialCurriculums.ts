import { UsuarioId } from '../../domain/value-objects/UsuarioId.js';
import { OfertaId } from '../../domain/value-objects/OfertaId.js';
import type { CurriculumOptimizadoRepository } from '../ports/CurriculumOptimizadoRepository.js';
import type { OfertaTrabajoRepository } from '../ports/OfertaTrabajoRepository.js';

export interface ItemHistorial {
  curriculumOptimizadoId: string;
  curriculumOrigenId: string;
  ofertaId: string;
  ofertaTitulo: string;
  ofertaEmpresa: string | null;
  ofertaDescripcionSnippet: string;
  ofertaDescripcion: string;
  scoreOriginal: number;
  scoreOptimizado: number;
  mejoraPct: number;
  fechaGeneracion: string;
}

export class ListarHistorialCurriculums {
  constructor(
    private readonly optimizados: CurriculumOptimizadoRepository,
    private readonly ofertas: OfertaTrabajoRepository,
  ) {}

  async ejecutar(input: { usuarioId: string }): Promise<ItemHistorial[]> {
    const lista = await this.optimizados.listarPorUsuario(UsuarioId.desdeString(input.usuarioId));

    // Optimizamos obteniendo las ofertas únicas (si hay repetidas) o todas directamente
    const items = await Promise.all(
      lista.map(async (cv) => {
        const oferta = await this.ofertas.buscarPorId(cv.ofertaId);
        return {
          curriculumOptimizadoId: cv.id.valor(),
          curriculumOrigenId: cv.curriculumOrigenId.valor(),
          ofertaId: cv.ofertaId.valor(),
          ofertaTitulo: oferta?.titulo ?? 'Oferta desconocida',
          ofertaEmpresa: oferta?.empresa ?? null,
          ofertaDescripcionSnippet: (oferta?.descripcion.substring(0, 100) ?? '') + '...',
          ofertaDescripcion: oferta?.descripcion ?? '',
          scoreOriginal: cv.scoreOriginal.valor(),
          scoreOptimizado: cv.scoreOptimizado.valor(),
          mejoraPct: cv.obtenerMejoraPct(),
          fechaGeneracion: cv.fechaGeneracion.toISOString(),
        };
      }),
    );

    return items;
  }
}
