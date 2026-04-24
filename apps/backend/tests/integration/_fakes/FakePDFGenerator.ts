import type { PDFGenerator } from '@application/ports/PDFGenerator.js';
import type { ContenidoCV } from '@domain/value-objects/ContenidoCV.js';

export class FakePDFGenerator implements PDFGenerator {
  llamadas = 0;

  async generarDesdeCV(cv: ContenidoCV): Promise<Buffer> {
    this.llamadas += 1;
    return Buffer.from(`PDF:${cv.datosPersonales.nombreCompleto}`);
  }
}
