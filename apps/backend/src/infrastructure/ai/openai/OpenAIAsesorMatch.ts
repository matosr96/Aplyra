import { AsesoriaMatchIACodec } from '../AsesoriaMatchIACodec.js';
import {
  construirPromptAsesoriaMatch,
  PROMPT_SISTEMA_ASESORIA_MATCH,
} from '../promptAsesoriaMatch.js';
import type { OpenAILike } from './OpenAIProvider.js';
import type {
  AsesorMatchIA,
  AsesoriaMatchIAInput,
  AsesoriaMatchIAResultado,
} from '../../../application/ports/AsesorMatchIA.js';

export class OpenAIAsesorMatch implements AsesorMatchIA {
  constructor(
    private readonly cliente: OpenAILike,
    private readonly modelo: string = 'gpt-4o-mini',
  ) {}

  async asesorar(input: AsesoriaMatchIAInput): Promise<AsesoriaMatchIAResultado> {
    const respuesta = await this.cliente.chat.completions.create({
      model: this.modelo,
      messages: [
        { role: 'system', content: PROMPT_SISTEMA_ASESORIA_MATCH },
        { role: 'user', content: construirPromptAsesoriaMatch(input) },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3,
    });
    const contenido = respuesta.choices[0]?.message.content;
    if (!contenido) {
      throw new Error('OpenAIAsesorMatch: respuesta vacía del modelo.');
    }
    return AsesoriaMatchIACodec.fromJSON(JSON.parse(contenido));
  }
}
