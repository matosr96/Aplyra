import { extraerTextoDOCX, MIME_DOCX } from './extraerTexto.js';
import { extraerDatosBasicos } from './heuristicas.js';
import type {
  ArchivoBuffer,
  CVParser,
  DatosExtraidosCV,
} from '../../application/ports/CVParser.js';

export class DOCXCVParser implements CVParser {
  soportaFormato(mimeType: string): boolean {
    return mimeType === MIME_DOCX;
  }

  async parsear(archivo: ArchivoBuffer): Promise<DatosExtraidosCV> {
    const texto = await extraerTextoDOCX(archivo.contenido);
    return extraerDatosBasicos(texto);
  }
}
