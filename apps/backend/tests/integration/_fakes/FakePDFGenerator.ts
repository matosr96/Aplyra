import type { PDFGenerator } from '@application/ports/PDFGenerator.js';
import type { ContenidoCV } from '@domain/value-objects/ContenidoCV.js';
import type { Plantilla } from '@domain/value-objects/Plantilla.js';

export class FakePDFGenerator implements PDFGenerator {
  llamadas: Array<{ plantilla: string }> = [];

  async generarDesdeCV(cv: ContenidoCV, plantilla: Plantilla): Promise<Buffer> {
    this.llamadas.push({ plantilla: plantilla.valor() });
    return Buffer.from(`PDF[${plantilla.valor()}]:${cv.datosPersonales.nombreCompleto}`);
  }
}
