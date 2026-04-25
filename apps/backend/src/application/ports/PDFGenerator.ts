import type { ContenidoCV } from '../../domain/value-objects/ContenidoCV.js';
import type { Plantilla } from '../../domain/value-objects/Plantilla.js';

export interface PDFGenerator {
  generarDesdeCV(cv: ContenidoCV, plantilla: Plantilla): Promise<Buffer>;
}
