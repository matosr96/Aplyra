import { AnalisisMatchIACodec } from '../AnalisisMatchIACodec.js';
import {
  construirPromptAnalisisMatch,
  PROMPT_SISTEMA_ANALISIS_MATCH,
} from '../promptAnalisisMatch.js';
import type { OpenAILike } from './OpenAIProvider.js';
import type {
  AnalisisMatchIAInput,
  AnalisisMatchIAResultado,
  AnalizadorMatchIA,
} from '../../../application/ports/AnalizadorMatchIA.js';

export class OpenAIAnalizadorMatch implements AnalizadorMatchIA {
  constructor(
    private readonly cliente: OpenAILike,
    private readonly modelo: string = 'gpt-4o-mini',
  ) {}

  async analizar(input: AnalisisMatchIAInput): Promise<AnalisisMatchIAResultado> {
    const respuesta = await this.cliente.chat.completions.create({
      model: this.modelo,
      messages: [
        { role: 'system', content: PROMPT_SISTEMA_ANALISIS_MATCH },
        { role: 'user', content: construirPromptAnalisisMatch(input) },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.2,
    });
    const contenido = respuesta.choices[0]?.message.content;
    if (!contenido) {
      throw new Error('OpenAIAnalizadorMatch: respuesta vacía del modelo.');
    }
    return AnalisisMatchIACodec.fromJSON(JSON.parse(contenido));
  }
}
