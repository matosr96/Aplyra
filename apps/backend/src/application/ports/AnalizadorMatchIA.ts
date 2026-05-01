import type { ContenidoCV } from '../../domain/value-objects/ContenidoCV.js';

export interface AnalisisMatchIAInput {
  curriculum: ContenidoCV;
  descripcionOferta: string;
}

export interface AnalisisMatchIAResultado {
  score: number;
  keywordsEncontradas: readonly string[];
  keywordsFaltantes: readonly string[];
  sugerenciasPorSeccion: ReadonlyMap<string, readonly string[]>;
}

export interface AnalizadorMatchIA {
  analizar(input: AnalisisMatchIAInput): Promise<AnalisisMatchIAResultado>;
}
