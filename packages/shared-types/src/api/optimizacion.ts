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

export type NivelEncajeDTO = 'bajo' | 'medio' | 'alto' | 'excelente';
export type RecomendacionDTO =
  | 'aplicar_ya'
  | 'aplicar_con_ajustes'
  | 'mejorar_antes'
  | 'no_recomendado';
export type BrechaSeniorityDTO = 'sub_calificado' | 'alineado' | 'sobre_calificado';
export type SeveridadBrechaDTO = 'alta' | 'media' | 'baja';
export type TipoRiesgoATSDTO = 'formato' | 'keyword_ausente' | 'seccion_faltante' | 'redaccion';
export type SeccionCVDTO =
  | 'habilidades'
  | 'experiencia'
  | 'educacion'
  | 'datosPersonales'
  | 'resumen';
export type ImpactoAccionDTO = 'alto' | 'medio' | 'bajo';
export type EsfuerzoAccionDTO = 'rapido' | 'moderado' | 'significativo';

export interface VeredictoDTO {
  nivelEncaje: NivelEncajeDTO;
  recomendacion: RecomendacionDTO;
  razonBreve: string;
}

export interface AlineacionSeniorityDTO {
  nivelDetectadoCV: string;
  nivelRequeridoOferta: string;
  brecha: BrechaSeniorityDTO;
}

export interface FortalezaClaveDTO {
  titulo: string;
  evidenciaCV: string;
  porQueImporta: string;
}

export interface BrechaCriticaDTO {
  titulo: string;
  severidad: SeveridadBrechaDTO;
  impacto: string;
  comoMitigar: string;
}

export interface RiesgoATSDTO {
  tipo: TipoRiesgoATSDTO;
  descripcion: string;
  correccion: string;
}

export interface AccionPlanDTO {
  orden: number;
  accion: string;
  seccionCV: SeccionCVDTO;
  impacto: ImpactoAccionDTO;
  esfuerzo: EsfuerzoAccionDTO;
}

export interface SkillTransferibleDTO {
  skill: string;
  aprovechamiento: string;
}

export interface AnalisisDetalladoDTO {
  veredicto: VeredictoDTO;
  resumenEjecutivo: string;
  alineacionSeniority: AlineacionSeniorityDTO;
  fortalezasClave: FortalezaClaveDTO[];
  brechasCriticas: BrechaCriticaDTO[];
  riesgosATS: RiesgoATSDTO[];
  planDeAccion: AccionPlanDTO[];
  skillsTransferibles: SkillTransferibleDTO[];
  preguntasEntrevistaProbables: string[];
  ganchoNarrativo: string;
}

export interface ReutilizacionAnalisisDTO {
  registroId: string;
  ofertaSimilarId: string;
  ofertaSimilarTitulo: string;
  similitud: number;
  edadDias: number;
  conteoReusos: number;
}

export interface AnalisisMatchDTO {
  score: number;
  keywordsEncontradas: string[];
  keywordsFaltantes: string[];
  sugerenciasPorSeccion: Record<string, string[]>;
  analisisDetallado?: AnalisisDetalladoDTO;
  reutilizado?: ReutilizacionAnalisisDTO;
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
  analisisDetallado?: AnalisisDetalladoDTO;
}

export interface CurriculumOptimizadoDTO {
  id: string;
  curriculumOrigenId: string;
  ofertaId: string;
  scoreOriginal: number;
  scoreOptimizado: number;
  version: number;
  fechaGeneracion: string;
  analisisDetallado?: AnalisisDetalladoDTO;
}
