import { DatosExtraidosCVCodec } from '../DatosExtraidosCVCodec.js';
import { construirPromptExtraccion, PROMPT_SISTEMA_EXTRACCION } from '../promptCVExtraccion.js';
import type { GenerativeModelLike } from './GeminiProvider.js';
import type { CVTextExtractor } from '../../../application/ports/CVTextExtractor.js';
import type { DatosExtraidosCV } from '../../../application/ports/CVParser.js';

export class GeminiCVTextExtractor implements CVTextExtractor {
  constructor(private readonly modelo: GenerativeModelLike) {}

  async extraer(textoCV: string): Promise<DatosExtraidosCV> {
    const promptCompleto = `${PROMPT_SISTEMA_EXTRACCION}\n\n${construirPromptExtraccion(textoCV)}`;
    const resultado = await this.modelo.generateContent({
      contents: [{ role: 'user', parts: [{ text: promptCompleto }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.1 },
    });
    const respuesta = resultado.response.text();
    if (!respuesta) {
      throw new Error('GeminiCVTextExtractor: respuesta vacía del modelo.');
    }
    return DatosExtraidosCVCodec.fromJSON(JSON.parse(respuesta));
  }
}
