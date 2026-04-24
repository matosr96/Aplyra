import pdfParse from 'pdf-parse/lib/pdf-parse.js';
import { extraerDatosBasicos } from './heuristicas.js';
import type {
  ArchivoBuffer,
  CVParser,
  DatosExtraidosCV,
} from '../../application/ports/CVParser.js';

const MIME_PDF = 'application/pdf';

export class PDFCVParser implements CVParser {
  soportaFormato(mimeType: string): boolean {
    return mimeType === MIME_PDF;
  }

  async parsear(archivo: ArchivoBuffer): Promise<DatosExtraidosCV> {
    const resultado = (await pdfParse(archivo.contenido)) as { text: string };
    return extraerDatosBasicos(resultado.text);
  }
}
