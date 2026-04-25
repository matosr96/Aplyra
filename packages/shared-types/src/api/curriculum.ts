export interface CurriculumDTO {
  id: string;
  titulo: string;
  fechaCreacion: string;
  fechaUltimaActualizacion: string;
  plantillaId?: string;
}

export interface CrearCurriculumManualRequest {
  titulo: string;
  plantillaId?: string;
  datosPersonales: DatosPersonalesDTO;
  experiencias: ExperienciaDTO[];
  educacion: EducacionDTO[];
  habilidades: HabilidadDTO[];
  idiomas: IdiomaDTO[];
  certificaciones: CertificacionDTO[];
}

export interface DatosPersonalesDTO {
  nombreCompleto: string;
  email: string;
  telefono: string | null;
  ubicacion: string | null;
  linkedin: string | null;
  github: string | null;
  portfolio: string | null;
}

export interface ExperienciaDTO {
  empresa: string;
  puesto: string;
  fechaInicio: string;
  fechaFin: string | null;
  logros: string[];
}

export interface EducacionDTO {
  institucion: string;
  titulo: string;
  fechaInicio: string;
  fechaFin: string | null;
}

export interface HabilidadDTO {
  nombre: string;
  nivel: 'basico' | 'intermedio' | 'avanzado' | 'experto';
}

export interface IdiomaDTO {
  nombre: string;
  nivel: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2' | 'nativo';
}

export interface CertificacionDTO {
  nombre: string;
  emisor: string;
  fecha: string;
}
