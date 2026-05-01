import type { ContenidoCV } from '../../domain/value-objects/ContenidoCV.js';
import type { AnalisisMatchIAResultado } from './AnalizadorMatchIA.js';

export type NivelEncaje = 'bajo' | 'medio' | 'alto' | 'excelente';
export type Recomendacion =
  | 'aplicar_ya'
  | 'aplicar_con_ajustes'
  | 'mejorar_antes'
  | 'no_recomendado';
export type BrechaSeniority = 'sub_calificado' | 'alineado' | 'sobre_calificado';
export type SeveridadBrecha = 'alta' | 'media' | 'baja';
export type TipoRiesgoATS = 'formato' | 'keyword_ausente' | 'seccion_faltante' | 'redaccion';
export type SeccionCV = 'habilidades' | 'experiencia' | 'educacion' | 'datosPersonales' | 'resumen';
export type ImpactoAccion = 'alto' | 'medio' | 'bajo';
export type EsfuerzoAccion = 'rapido' | 'moderado' | 'significativo';

export interface Veredicto {
  readonly nivelEncaje: NivelEncaje;
  readonly recomendacion: Recomendacion;
  readonly razonBreve: string;
}

export interface AlineacionSeniority {
  readonly nivelDetectadoCV: string;
  readonly nivelRequeridoOferta: string;
  readonly brecha: BrechaSeniority;
}

export interface FortalezaClave {
  readonly titulo: string;
  readonly evidenciaCV: string;
  readonly porQueImporta: string;
}

export interface BrechaCritica {
  readonly titulo: string;
  readonly severidad: SeveridadBrecha;
  readonly impacto: string;
  readonly comoMitigar: string;
}

export interface RiesgoATS {
  readonly tipo: TipoRiesgoATS;
  readonly descripcion: string;
  readonly correccion: string;
}

export interface AccionPlan {
  readonly orden: number;
  readonly accion: string;
  readonly seccionCV: SeccionCV;
  readonly impacto: ImpactoAccion;
  readonly esfuerzo: EsfuerzoAccion;
}

export interface SkillTransferible {
  readonly skill: string;
  readonly aprovechamiento: string;
}

export interface AsesoriaMatchIAInput {
  readonly curriculum: ContenidoCV;
  readonly descripcionOferta: string;
  readonly analisisBase: AnalisisMatchIAResultado;
}

export interface AsesoriaMatchIAResultado {
  readonly veredicto: Veredicto;
  readonly resumenEjecutivo: string;
  readonly alineacionSeniority: AlineacionSeniority;
  readonly fortalezasClave: readonly FortalezaClave[];
  readonly brechasCriticas: readonly BrechaCritica[];
  readonly riesgosATS: readonly RiesgoATS[];
  readonly planDeAccion: readonly AccionPlan[];
  readonly skillsTransferibles: readonly SkillTransferible[];
  readonly preguntasEntrevistaProbables: readonly string[];
  readonly ganchoNarrativo: string;
}

export interface AsesorMatchIA {
  asesorar(input: AsesoriaMatchIAInput): Promise<AsesoriaMatchIAResultado>;
}
