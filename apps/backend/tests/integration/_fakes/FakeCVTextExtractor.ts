import type { CVTextExtractor } from '@application/ports/CVTextExtractor.js';
import type { DatosExtraidosCV } from '@application/ports/CVParser.js';

export class FakeCVTextExtractor implements CVTextExtractor {
  readonly llamadas: string[] = [];

  constructor(private readonly resultado: DatosExtraidosCV | Error) {}

  async extraer(textoCV: string): Promise<DatosExtraidosCV> {
    this.llamadas.push(textoCV);
    if (this.resultado instanceof Error) throw this.resultado;
    return this.resultado;
  }
}
