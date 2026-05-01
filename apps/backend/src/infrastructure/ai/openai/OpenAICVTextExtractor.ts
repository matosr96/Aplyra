import { DatosExtraidosCVCodec } from '../DatosExtraidosCVCodec.js';
import { construirPromptExtraccion, PROMPT_SISTEMA_EXTRACCION } from '../promptCVExtraccion.js';
import type { OpenAILike } from './OpenAIProvider.js';
import type { CVTextExtractor } from '../../../application/ports/CVTextExtractor.js';
import type { DatosExtraidosCV } from '../../../application/ports/CVParser.js';

export class OpenAICVTextExtractor implements CVTextExtractor {
  constructor(
    private readonly cliente: OpenAILike,
    private readonly modelo: string = 'gpt-4o-mini',
  ) {}

  async extraer(textoCV: string): Promise<DatosExtraidosCV> {
    const respuesta = await this.cliente.chat.completions.create({
      model: this.modelo,
      messages: [
        { role: 'system', content: PROMPT_SISTEMA_EXTRACCION },
        { role: 'user', content: construirPromptExtraccion(textoCV) },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.1,
    });

    const contenido = respuesta.choices[0]?.message.content;
    if (!contenido) {
      throw new Error('OpenAICVTextExtractor: respuesta vacía del modelo.');
    }
    return DatosExtraidosCVCodec.fromJSON(JSON.parse(contenido));
  }
}
