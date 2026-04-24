import { contenidoCVDesdeJSON } from '../contenidoCVDesdeJSON.js';
import { construirPromptUsuario, PROMPT_SISTEMA } from '../promptCV.js';
import type { AIProvider, OptimizarCVInput } from '../../../application/ports/AIProvider.js';
import type { ContenidoCV } from '../../../domain/value-objects/ContenidoCV.js';

export interface ChatCompletionsClient {
  create(params: {
    model: string;
    messages: Array<{ role: 'system' | 'user'; content: string }>;
    response_format?: { type: 'json_object' };
    temperature?: number;
  }): Promise<{ choices: Array<{ message: { content: string | null } }> }>;
}

export interface OpenAILike {
  chat: { completions: ChatCompletionsClient };
}

export class OpenAIProvider implements AIProvider {
  constructor(
    private readonly cliente: OpenAILike,
    private readonly modelo: string = 'gpt-4o-mini',
  ) {}

  async optimizarCurriculum(input: OptimizarCVInput): Promise<ContenidoCV> {
    const respuesta = await this.cliente.chat.completions.create({
      model: this.modelo,
      messages: [
        { role: 'system', content: PROMPT_SISTEMA },
        { role: 'user', content: construirPromptUsuario(input) },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.2,
    });

    const contenido = respuesta.choices[0]?.message.content;
    if (!contenido) {
      throw new Error('OpenAIProvider: respuesta vacía del modelo.');
    }
    return contenidoCVDesdeJSON(JSON.parse(contenido));
  }
}
