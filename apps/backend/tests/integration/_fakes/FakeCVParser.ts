import type { ArchivoBuffer, CVParser, DatosExtraidosCV } from '@application/ports/CVParser.js';

const MIME_SOPORTADOS = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

export class FakeCVParser implements CVParser {
  constructor(private readonly resultado: DatosExtraidosCV) {}

  soportaFormato(mimeType: string): boolean {
    return MIME_SOPORTADOS.has(mimeType);
  }

  async parsear(_archivo: ArchivoBuffer): Promise<DatosExtraidosCV> {
    return this.resultado;
  }
}
