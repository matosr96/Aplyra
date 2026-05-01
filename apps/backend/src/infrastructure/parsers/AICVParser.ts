import { extraerTextoDOCX, extraerTextoPDF, MIME_DOCX, MIME_PDF } from './extraerTexto.js';
import { FormatoNoSoportadoError } from '../../application/errors/FormatoNoSoportadoError.js';
import type {
  ArchivoBuffer,
  CVParser,
  DatosExtraidosCV,
} from '../../application/ports/CVParser.js';
import type { CVTextExtractor } from '../../application/ports/CVTextExtractor.js';

export interface Logger {
  warn(mensaje: string, meta?: Record<string, unknown>): void;
}

export interface AICVParserDeps {
  extractor: CVTextExtractor;
  fallback: CVParser;
  logger?: Logger;
}

export class AICVParser implements CVParser {
  private readonly extractor: CVTextExtractor;
  private readonly fallback: CVParser;
  private readonly logger?: Logger;

  constructor(deps: AICVParserDeps) {
    this.extractor = deps.extractor;
    this.fallback = deps.fallback;
    if (deps.logger) this.logger = deps.logger;
  }

  soportaFormato(mimeType: string): boolean {
    return mimeType === MIME_PDF || mimeType === MIME_DOCX;
  }

  async parsear(archivo: ArchivoBuffer): Promise<DatosExtraidosCV> {
    if (!this.soportaFormato(archivo.mimeType)) {
      throw new FormatoNoSoportadoError(archivo.mimeType);
    }

    const texto = await this.extraerTexto(archivo);
    if (texto.trim().length === 0) {
      return this.fallback.parsear(archivo);
    }

    try {
      return await this.extractor.extraer(texto);
    } catch (err) {
      this.logger?.warn('AICVParser: extracción IA falló, usando fallback heurístico.', {
        error: err instanceof Error ? err.message : String(err),
      });
      return this.fallback.parsear(archivo);
    }
  }

  private extraerTexto(archivo: ArchivoBuffer): Promise<string> {
    if (archivo.mimeType === MIME_PDF) return extraerTextoPDF(archivo.contenido);
    return extraerTextoDOCX(archivo.contenido);
  }
}
