// Tipos espejo del frontend web (apps/frontend/src/lib/types.ts). Si cambian
// allá, actualizar aquí. El backend define el contrato canónico.

export type IdPlantilla = 'clasica' | 'moderna' | 'harvard';

export const PLANTILLAS: readonly {
  id: IdPlantilla;
  nombre: string;
  descripcion: string;
}[] = [
  {
    id: 'clasica',
    nombre: 'Clásica',
    descripcion: 'Una columna, sobria y 100% compatible con ATS.',
  },
  {
    id: 'moderna',
    nombre: 'Moderna',
    descripcion: 'Dos columnas con barra lateral oscura y nivel de skills visual.',
  },
  {
    id: 'harvard',
    nombre: 'Harvard',
    descripcion: 'Académica, una columna con secciones tipográficas clásicas.',
  },
] as const;

export type NivelHabilidad = 'basico' | 'intermedio' | 'avanzado' | 'experto';
export const NIVELES_HABILIDAD: NivelHabilidad[] = [
  'basico',
  'intermedio',
  'avanzado',
  'experto',
];

export type NivelIdioma = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2' | 'nativo';
export const NIVELES_IDIOMA: NivelIdioma[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'nativo'];

export type NivelEncaje = 'bajo' | 'medio' | 'alto' | 'excelente';
export type Recomendacion =
  | 'aplicar_ya'
  | 'aplicar_con_ajustes'
  | 'mejorar_antes'
  | 'no_recomendado';
export type BrechaSeniority = 'sub_calificado' | 'alineado' | 'sobre_calificado';
export type SeveridadBrecha = 'alta' | 'media' | 'baja';
export type TipoRiesgoATS = 'formato' | 'keyword_ausente' | 'seccion_faltante' | 'redaccion';
export type SeccionCV =
  | 'habilidades'
  | 'experiencia'
  | 'educacion'
  | 'datosPersonales'
  | 'resumen';
export type ImpactoAccion = 'alto' | 'medio' | 'bajo';
export type EsfuerzoAccion = 'rapido' | 'moderado' | 'significativo';

export interface AnalisisDetallado {
  veredicto: { nivelEncaje: NivelEncaje; recomendacion: Recomendacion; razonBreve: string };
  resumenEjecutivo: string;
  alineacionSeniority: {
    nivelDetectadoCV: string;
    nivelRequeridoOferta: string;
    brecha: BrechaSeniority;
  };
  fortalezasClave: { titulo: string; evidenciaCV: string; porQueImporta: string }[];
  brechasCriticas: {
    titulo: string;
    severidad: SeveridadBrecha;
    impacto: string;
    comoMitigar: string;
  }[];
  riesgosATS: { tipo: TipoRiesgoATS; descripcion: string; correccion: string }[];
  planDeAccion: {
    orden: number;
    accion: string;
    seccionCV: SeccionCV;
    impacto: ImpactoAccion;
    esfuerzo: EsfuerzoAccion;
  }[];
  skillsTransferibles: { skill: string; aprovechamiento: string }[];
  preguntasEntrevistaProbables: string[];
  ganchoNarrativo: string;
}

export interface ReutilizacionAnalisis {
  registroId: string;
  ofertaSimilarId: string;
  ofertaSimilarTitulo: string;
  similitud: number;
  edadDias: number;
  conteoReusos: number;
}

export interface ResumenCambios {
  logrosReformulados: number;
  totalLogros: number;
  keywordsInsertadas: string[];
  habilidadesReordenadas: boolean;
  habilidadesEliminadas: number;
  seccionesEditadas: string[];
}

export interface PerfilDTO {
  id: string;
  titulo: string;
  datosPersonales: {
    nombreCompleto: string;
    email: string;
    telefono: string | null;
    ubicacion: string | null;
    linkedin: string | null;
    github: string | null;
    portfolio: string | null;
  };
  experiencias: {
    empresa: string;
    puesto: string;
    fechaInicio: string;
    fechaFin: string | null;
    logros: string[];
  }[];
  educacion: {
    institucion: string;
    titulo: string;
    fechaInicio: string;
    fechaFin: string | null;
  }[];
  habilidades: { nombre: string; nivel: NivelHabilidad }[];
  idiomas: { nombre: string; nivel: NivelIdioma }[];
  certificaciones: { nombre: string; emisor: string; fecha: string }[];
  fechaCreacion: string;
  fechaUltimaActualizacion: string;
}
