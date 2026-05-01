import type { DatosExtraidosCV } from './CVParser.js';

export interface CVTextExtractor {
  extraer(textoCV: string): Promise<DatosExtraidosCV>;
}
