import { extraerTextoPDF, MIME_PDF } from './extraerTexto.js';
import { extraerDatosBasicos } from './heuristicas.js';
import type {
  ArchivoBuffer,
  CVParser,
  DatosExtraidosCV,
} from '../../application/ports/CVParser.js';

export class PDFCVParser implements CVParser {
  soportaFormato(mimeType: string): boolean {
    return mimeType === MIME_PDF;
  }

  async parsear(archivo: ArchivoBuffer): Promise<DatosExtraidosCV> {
    const texto = await extraerTextoPDF(archivo.contenido);
    return extraerDatosBasicos(texto);
  }
}
