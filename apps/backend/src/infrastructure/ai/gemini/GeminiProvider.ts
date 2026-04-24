import { contenidoCVDesdeJSON } from '../contenidoCVDesdeJSON.js';
import { construirPromptUsuario, PROMPT_SISTEMA } from '../promptCV.js';
import type { AIProvider, OptimizarCVInput } from '../../../application/ports/AIProvider.js';
import type { ContenidoCV } from '../../../domain/value-objects/ContenidoCV.js';

export interface GenerativeContent {
  response: { text(): string };
}

export interface GenerativeModelLike {
  generateContent(params: {
    contents: Array<{ role: 'user'; parts: Array<{ text: string }> }>;
    generationConfig?: { responseMimeType?: string; temperature?: number };
  }): Promise<GenerativeContent>;
}

export class GeminiProvider implements AIProvider {
  constructor(private readonly modelo: GenerativeModelLike) {}

  async optimizarCurriculum(input: OptimizarCVInput): Promise<ContenidoCV> {
    const promptCompleto = `${PROMPT_SISTEMA}\n\n${construirPromptUsuario(input)}`;
    const resultado = await this.modelo.generateContent({
      contents: [{ role: 'user', parts: [{ text: promptCompleto }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
    });
    const texto = resultado.response.text();
    if (!texto) {
      throw new Error('GeminiProvider: respuesta vacía del modelo.');
    }
    return contenidoCVDesdeJSON(JSON.parse(texto));
  }
}
