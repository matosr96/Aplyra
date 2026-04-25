import { FormatoNoSoportadoError } from '../errors/FormatoNoSoportadoError.js';
import type { ArchivoBuffer, CVParser, DatosExtraidosCV } from '../ports/CVParser.js';

export interface ImportarCVDesdeArchivoInput {
  archivo: ArchivoBuffer;
}

/**
 * Parsea un archivo PDF/DOCX y devuelve los datos extraídos sin persistir
 * nada. El frontend usa el resultado para pre-rellenar el wizard del perfil
 * — el guardado lo hace GuardarPerfil después de que el usuario revise.
 */
export class ImportarCVDesdeArchivo {
  constructor(private readonly parser: CVParser) {}

  async ejecutar(input: ImportarCVDesdeArchivoInput): Promise<DatosExtraidosCV> {
    if (!this.parser.soportaFormato(input.archivo.mimeType)) {
      throw new FormatoNoSoportadoError(input.archivo.mimeType);
    }
    return this.parser.parsear(input.archivo);
  }
}
