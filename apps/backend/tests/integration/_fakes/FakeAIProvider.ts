import type { AIProvider, OptimizarCVInput } from '@application/ports/AIProvider.js';
import type { ContenidoCV } from '@domain/value-objects/ContenidoCV.js';

export class FakeAIProvider implements AIProvider {
  llamadas: OptimizarCVInput[] = [];

  constructor(private readonly construirRespuesta: (input: OptimizarCVInput) => ContenidoCV) {}

  async optimizarCurriculum(input: OptimizarCVInput): Promise<ContenidoCV> {
    this.llamadas.push(input);
    return this.construirRespuesta(input);
  }
}
