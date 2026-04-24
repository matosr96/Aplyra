import { describe, it, expect } from 'vitest';
import { OpenAIProvider, type OpenAILike } from '@infrastructure/ai/openai/OpenAIProvider.js';
import { ContenidoCV, DatosPersonales, Email, Experiencia } from '@domain/value-objects/index.js';

const cvOriginal = ContenidoCV.crear({
  datosPersonales: DatosPersonales.crear({
    nombreCompleto: 'Juan',
    email: Email.crear('u@x.com'),
  }),
  experiencias: [
    Experiencia.crear({
      empresa: 'Acme',
      puesto: 'Dev',
      fechaInicio: new Date('2022-01-01'),
      fechaFin: null,
      logros: ['orig'],
    }),
  ],
  educacion: [],
  habilidades: [],
  idiomas: [],
  certificaciones: [],
});

const respuestaJson = JSON.stringify({
  datosPersonales: { nombreCompleto: 'Juan', email: 'u@x.com' },
  experiencias: [
    {
      empresa: 'Acme',
      puesto: 'Dev',
      fechaInicio: '2022-01-01T00:00:00.000Z',
      fechaFin: null,
      logros: ['Implementé fastify reformulado'],
    },
  ],
  educacion: [],
  habilidades: [{ nombre: 'TypeScript', nivel: 'avanzado' }],
  idiomas: [],
  certificaciones: [],
});

function clienteMock(content: string | null): OpenAILike & { ultimaLlamada: unknown } {
  let ultimaLlamada: unknown = null;
  return {
    get ultimaLlamada() {
      return ultimaLlamada;
    },
    chat: {
      completions: {
        async create(params) {
          ultimaLlamada = params;
          return { choices: [{ message: { content } }] };
        },
      },
    },
  };
}

describe('OpenAIProvider', () => {
  it('envía system prompt + user prompt y deserializa la respuesta JSON a ContenidoCV', async () => {
    const cliente = clienteMock(respuestaJson);
    const provider = new OpenAIProvider(cliente, 'gpt-4o-mini');
    const cv = await provider.optimizarCurriculum({
      curriculumOriginal: cvOriginal,
      descripcionOferta: 'busco fastify',
      keywordsObjetivo: ['fastify', 'typescript'],
      idioma: 'es',
    });
    expect(cv.habilidades[0]?.nombre).toBe('TypeScript');
    expect(cv.experiencias[0]?.logros[0]).toMatch(/fastify/);

    const llamada = cliente.ultimaLlamada as {
      model: string;
      messages: Array<{ role: string; content: string }>;
      response_format?: { type: string };
    };
    expect(llamada.model).toBe('gpt-4o-mini');
    expect(llamada.messages[0]!.role).toBe('system');
    expect(llamada.messages[1]!.content).toContain('fastify');
    expect(llamada.response_format).toEqual({ type: 'json_object' });
  });

  it('lanza si la respuesta del modelo viene vacía', async () => {
    const provider = new OpenAIProvider(clienteMock(null));
    await expect(
      provider.optimizarCurriculum({
        curriculumOriginal: cvOriginal,
        descripcionOferta: 'X',
        keywordsObjetivo: [],
        idioma: 'es',
      }),
    ).rejects.toThrow(/respuesta vacía/);
  });
});
