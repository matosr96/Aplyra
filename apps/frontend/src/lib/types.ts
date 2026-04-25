export type IdPlantilla = 'clasica' | 'moderna' | 'harvard';

export const PLANTILLAS: ReadonlyArray<{ id: IdPlantilla; nombre: string; descripcion: string }> = [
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
export const NIVELES_HABILIDAD: NivelHabilidad[] = ['basico', 'intermedio', 'avanzado', 'experto'];

export type NivelIdioma = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2' | 'nativo';
export const NIVELES_IDIOMA: NivelIdioma[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'nativo'];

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
  experiencias: Array<{
    empresa: string;
    puesto: string;
    fechaInicio: string;
    fechaFin: string | null;
    logros: string[];
  }>;
  educacion: Array<{
    institucion: string;
    titulo: string;
    fechaInicio: string;
    fechaFin: string | null;
  }>;
  habilidades: Array<{ nombre: string; nivel: NivelHabilidad }>;
  idiomas: Array<{ nombre: string; nivel: NivelIdioma }>;
  certificaciones: Array<{ nombre: string; emisor: string; fecha: string }>;
  fechaCreacion: string;
  fechaUltimaActualizacion: string;
}
