import type { CrearCurriculumInput } from '../../domain/entities/Curriculum.js';

export interface ArchivoBuffer {
  contenido: Buffer;
  mimeType: string;
  nombreOriginal: string;
}

export type DatosExtraidosCV = CrearCurriculumInput;

export interface CVParser {
  parsear(archivo: ArchivoBuffer): Promise<DatosExtraidosCV>;
  soportaFormato(mimeType: string): boolean;
}
