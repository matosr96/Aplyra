import { AsesoriaMatchIACodec } from '../AsesoriaMatchIACodec.js';
import {
  construirPromptAsesoriaMatch,
  PROMPT_SISTEMA_ASESORIA_MATCH,
} from '../promptAsesoriaMatch.js';
import {
  GEMINI_MAX_OUTPUT_TOKENS,
  GEMINI_THINKING_DISABLED,
  type GenerativeModelLike,
} from './GeminiProvider.js';
import type {
  AsesorMatchIA,
  AsesoriaMatchIAInput,
  AsesoriaMatchIAResultado,
} from '../../../application/ports/AsesorMatchIA.js';

export class GeminiAsesorMatch implements AsesorMatchIA {
  constructor(private readonly modelo: GenerativeModelLike) {}

  async asesorar(input: AsesoriaMatchIAInput): Promise<AsesoriaMatchIAResultado> {
    const promptCompleto = `${PROMPT_SISTEMA_ASESORIA_MATCH}\n\n${construirPromptAsesoriaMatch(input)}`;
    const resultado = await this.modelo.generateContent({
      contents: [{ role: 'user', parts: [{ text: promptCompleto }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.3,
        maxOutputTokens: GEMINI_MAX_OUTPUT_TOKENS,
        thinkingConfig: GEMINI_THINKING_DISABLED,
      },
    });
    const respuesta = resultado.response.text();
    if (!respuesta) {
      throw new Error('GeminiAsesorMatch: respuesta vacía del modelo.');
    }
    return AsesoriaMatchIACodec.fromJSON(JSON.parse(respuesta));
  }
}
