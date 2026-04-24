import { describe, it, expect } from 'vitest';
import {
  GeminiProvider,
  type GenerativeModelLike,
} from '@infrastructure/ai/gemini/GeminiProvider.js';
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
      logros: ['Implementé fastify reformulado por gemini'],
    },
  ],
  educacion: [],
  habilidades: [{ nombre: 'Go', nivel: 'experto' }],
  idiomas: [],
  certificaciones: [],
});

function modeloMock(texto: string): GenerativeModelLike & { ultimaLlamada: unknown } {
  let ultimaLlamada: unknown = null;
  return {
    get ultimaLlamada() {
      return ultimaLlamada;
    },
    async generateContent(params) {
      ultimaLlamada = params;
      return { response: { text: () => texto } };
    },
  };
}

describe('GeminiProvider', () => {
  it('serializa el prompt para Gemini y deserializa la respuesta JSON', async () => {
    const modelo = modeloMock(respuestaJson);
    const provider = new GeminiProvider(modelo);
    const cv = await provider.optimizarCurriculum({
      curriculumOriginal: cvOriginal,
      descripcionOferta: 'busco fastify',
      keywordsObjetivo: ['fastify'],
      idioma: 'es',
    });
    expect(cv.habilidades[0]?.nombre).toBe('Go');
    expect(cv.experiencias[0]?.logros[0]).toMatch(/gemini/);

    const llamada = modelo.ultimaLlamada as {
      generationConfig: { responseMimeType?: string };
      contents: Array<{ parts: Array<{ text: string }> }>;
    };
    expect(llamada.generationConfig.responseMimeType).toBe('application/json');
    expect(llamada.contents[0]!.parts[0]!.text).toContain('fastify');
  });

  it('lanza si la respuesta del modelo viene vacía', async () => {
    const provider = new GeminiProvider(modeloMock(''));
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
