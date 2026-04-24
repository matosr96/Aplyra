import type { ContenidoCurriculumInput } from '../../domain/entities/Curriculum.js';

export interface ArchivoBuffer {
  contenido: Buffer;
  mimeType: string;
  nombreOriginal: string;
}

export type DatosExtraidosCV = ContenidoCurriculumInput;

export interface CVParser {
  parsear(archivo: ArchivoBuffer): Promise<DatosExtraidosCV>;
  soportaFormato(mimeType: string): boolean;
}
