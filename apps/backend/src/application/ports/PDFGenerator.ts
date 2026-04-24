import type { ContenidoCV } from '../../domain/value-objects/ContenidoCV.js';

export interface PDFGenerator {
  generarDesdeCV(cv: ContenidoCV): Promise<Buffer>;
}
