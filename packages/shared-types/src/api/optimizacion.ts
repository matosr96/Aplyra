export interface CrearOfertaRequest {
  titulo: string;
  empresa: string | null;
  descripcion: string;
}

export interface OfertaDTO {
  id: string;
  titulo: string;
  empresa: string | null;
  descripcion: string;
  keywordsExtraidas: string[];
  fechaCaptura: string;
}

export interface AnalizarMatchRequest {
  curriculumId: string;
  ofertaId: string;
}

export interface AnalisisMatchDTO {
  score: number;
  keywordsEncontradas: string[];
  keywordsFaltantes: string[];
  sugerenciasPorSeccion: Record<string, string[]>;
}

export interface GenerarOptimizadoRequest {
  curriculumId: string;
  ofertaId: string;
}

export interface GenerarOptimizadoResponse {
  curriculumOptimizadoId: string;
  scoreOriginal: number;
  scoreOptimizado: number;
  mejoraPct: number;
  fechaGeneracion: string;
}

export interface CurriculumOptimizadoDTO {
  id: string;
  curriculumOrigenId: string;
  ofertaId: string;
  scoreOriginal: number;
  scoreOptimizado: number;
  version: number;
  fechaGeneracion: string;
}
