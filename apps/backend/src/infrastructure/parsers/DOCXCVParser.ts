import mammoth from 'mammoth';
import { extraerDatosBasicos } from './heuristicas.js';
import type {
  ArchivoBuffer,
  CVParser,
  DatosExtraidosCV,
} from '../../application/ports/CVParser.js';

const MIME_DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

export class DOCXCVParser implements CVParser {
  soportaFormato(mimeType: string): boolean {
    return mimeType === MIME_DOCX;
  }

  async parsear(archivo: ArchivoBuffer): Promise<DatosExtraidosCV> {
    const { value } = await mammoth.extractRawText({ buffer: archivo.contenido });
    return extraerDatosBasicos(value);
  }
}
