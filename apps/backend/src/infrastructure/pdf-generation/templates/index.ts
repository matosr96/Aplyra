import { renderClasica } from './clasica.js';
import { renderHarvard } from './harvard.js';
import { renderModerna } from './moderna.js';
import type { ContenidoCV } from '../../../domain/value-objects/ContenidoCV.js';
import type { IdPlantilla, Plantilla } from '../../../domain/value-objects/Plantilla.js';

const RENDERERS: Record<IdPlantilla, (cv: ContenidoCV) => string> = {
  clasica: renderClasica,
  moderna: renderModerna,
  harvard: renderHarvard,
};

export function renderizarHTML(cv: ContenidoCV, plantilla: Plantilla): string {
  return RENDERERS[plantilla.valor()](cv);
}
