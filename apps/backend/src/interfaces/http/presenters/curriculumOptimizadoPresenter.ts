import type { CurriculumOptimizado } from '../../../domain/entities/CurriculumOptimizado.js';

export function presentarCurriculumOptimizado(cv: CurriculumOptimizado): unknown {
  return {
    id: cv.id.valor(),
    curriculumOrigenId: cv.curriculumOrigenId.valor(),
    ofertaId: cv.ofertaId.valor(),
    scoreOriginal: cv.scoreOriginal.valor(),
    scoreOptimizado: cv.scoreOptimizado.valor(),
    mejoraPct: cv.obtenerMejoraPct(),
    version: cv.version,
    fechaGeneracion: cv.fechaGeneracion.toISOString(),
    ...(cv.analisisDetallado && { analisisDetallado: cv.analisisDetallado }),
    ...(cv.resumenCambios && { resumenCambios: cv.resumenCambios }),
  };
}
