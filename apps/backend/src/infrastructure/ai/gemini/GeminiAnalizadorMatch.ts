import { AnalisisMatchIACodec } from '../AnalisisMatchIACodec.js';
import {
  construirPromptAnalisisMatch,
  PROMPT_SISTEMA_ANALISIS_MATCH,
} from '../promptAnalisisMatch.js';
import {
  GEMINI_MAX_OUTPUT_TOKENS,
  GEMINI_THINKING_DISABLED,
  type GenerativeModelLike,
} from './GeminiProvider.js';
import type {
  AnalisisMatchIAInput,
  AnalisisMatchIAResultado,
  AnalizadorMatchIA,
} from '../../../application/ports/AnalizadorMatchIA.js';

export class GeminiAnalizadorMatch implements AnalizadorMatchIA {
  constructor(private readonly modelo: GenerativeModelLike) {}

  async analizar(input: AnalisisMatchIAInput): Promise<AnalisisMatchIAResultado> {
    const promptCompleto = `${PROMPT_SISTEMA_ANALISIS_MATCH}\n\n${construirPromptAnalisisMatch(input)}`;
    const resultado = await this.modelo.generateContent({
      contents: [{ role: 'user', parts: [{ text: promptCompleto }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.2,
        maxOutputTokens: GEMINI_MAX_OUTPUT_TOKENS,
        thinkingConfig: GEMINI_THINKING_DISABLED,
      },
    });
    const respuesta = resultado.response.text();
    if (!respuesta) {
      throw new Error('GeminiAnalizadorMatch: respuesta vacía del modelo.');
    }
    return AnalisisMatchIACodec.fromJSON(JSON.parse(respuesta));
  }
}
