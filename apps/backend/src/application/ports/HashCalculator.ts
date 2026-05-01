import type { ContenidoCV } from '../../domain/value-objects/ContenidoCV.js';

export interface HashCalculator {
  hashearContenidoCV(contenido: ContenidoCV): string;
}
