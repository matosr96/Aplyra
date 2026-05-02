import { ContenidoCVCodec } from '../ContenidoCVCodec.js';
import { construirPromptUsuario, PROMPT_SISTEMA } from '../promptCV.js';
import type { AIProvider, OptimizarCVInput } from '../../../application/ports/AIProvider.js';
import type { ContenidoCV } from '../../../domain/value-objects/ContenidoCV.js';

export interface GenerativeContent {
  response: { text(): string };
}

export interface GenerativeModelLike {
  generateContent(params: {
    contents: Array<{ role: 'user'; parts: Array<{ text: string }> }>;
    generationConfig?: {
      responseMimeType?: string;
      temperature?: number;
      maxOutputTokens?: number;
      thinkingConfig?: { thinkingBudget: number };
    };
  }): Promise<GenerativeContent>;
}

// Cap explícito para evitar que gemini-2.5-flash agote el budget en thinking
// y devuelva respuestas vacías o JSON cortado (mismo problema que Orienta).
export const GEMINI_MAX_OUTPUT_TOKENS = 8192;
export const GEMINI_THINKING_DISABLED = { thinkingBudget: 0 } as const;

export class GeminiProvider implements AIProvider {
  constructor(private readonly modelo: GenerativeModelLike) {}

  async optimizarCurriculum(input: OptimizarCVInput): Promise<ContenidoCV> {
    const promptCompleto = `${PROMPT_SISTEMA}\n\n${construirPromptUsuario(input)}`;
    const resultado = await this.modelo.generateContent({
      contents: [{ role: 'user', parts: [{ text: promptCompleto }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.2,
        maxOutputTokens: GEMINI_MAX_OUTPUT_TOKENS,
        thinkingConfig: GEMINI_THINKING_DISABLED,
      },
    });
    const texto = resultado.response.text();
    if (!texto) {
      throw new Error('GeminiProvider: respuesta vacía del modelo.');
    }
    return ContenidoCVCodec.fromJSON(JSON.parse(texto));
  }
}
