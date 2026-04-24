import type { ContenidoCV } from '../../domain/value-objects/ContenidoCV.js';

export type IdiomaCV = 'es' | 'en';

export interface OptimizarCVInput {
  curriculumOriginal: ContenidoCV;
  descripcionOferta: string;
  keywordsObjetivo: readonly string[];
  idioma: IdiomaCV;
}

export interface AIProvider {
  optimizarCurriculum(input: OptimizarCVInput): Promise<ContenidoCV>;
}
