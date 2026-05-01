import { describe, expect, it, vi, beforeEach } from 'vitest';
import { AICVParser } from '@infrastructure/parsers/AICVParser.js';
import { FormatoNoSoportadoError } from '@application/errors/FormatoNoSoportadoError.js';
import { FakeCVParser } from './_fakes/FakeCVParser.js';
import { FakeCVTextExtractor } from './_fakes/FakeCVTextExtractor.js';
import { datosCVManual } from './_fixtures.js';

const mocks = vi.hoisted(() => ({
  extraerTextoPDF: vi.fn<(b: Buffer) => Promise<string>>(),
  extraerTextoDOCX: vi.fn<(b: Buffer) => Promise<string>>(),
}));

vi.mock('@infrastructure/parsers/extraerTexto.js', async () => {
  const actual = await vi.importActual<typeof import('@infrastructure/parsers/extraerTexto.js')>(
    '@infrastructure/parsers/extraerTexto.js',
  );
  return {
    ...actual,
    extraerTextoPDF: mocks.extraerTextoPDF,
    extraerTextoDOCX: mocks.extraerTextoDOCX,
  };
});

const archivoPDF = {
  contenido: Buffer.from('pdf-bytes'),
  mimeType: 'application/pdf',
  nombreOriginal: 'cv.pdf',
};
const archivoDOCX = {
  contenido: Buffer.from('docx-bytes'),
  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  nombreOriginal: 'cv.docx',
};

function datosSinTitulo() {
  const { titulo: _t, ...sinTitulo } = datosCVManual();
  return sinTitulo;
}

describe('AICVParser', () => {
  beforeEach(() => {
    mocks.extraerTextoPDF.mockReset();
    mocks.extraerTextoDOCX.mockReset();
  });

  it('soporta application/pdf y el mime DOCX, rechaza otros', () => {
    const parser = new AICVParser({
      extractor: new FakeCVTextExtractor(datosSinTitulo()),
      fallback: new FakeCVParser(datosSinTitulo()),
    });
    expect(parser.soportaFormato('application/pdf')).toBe(true);
    expect(parser.soportaFormato(archivoDOCX.mimeType)).toBe(true);
    expect(parser.soportaFormato('image/png')).toBe(false);
  });

  it('lanza FormatoNoSoportadoError cuando el mime no se soporta', async () => {
    const parser = new AICVParser({
      extractor: new FakeCVTextExtractor(datosSinTitulo()),
      fallback: new FakeCVParser(datosSinTitulo()),
    });
    await expect(parser.parsear({ ...archivoPDF, mimeType: 'image/png' })).rejects.toThrow(
      FormatoNoSoportadoError,
    );
  });

  it('extrae texto de PDF y delega al extractor IA', async () => {
    mocks.extraerTextoPDF.mockResolvedValue('Texto plano del CV');
    const datosIA = datosSinTitulo();
    const extractor = new FakeCVTextExtractor(datosIA);
    const fallback = new FakeCVParser(datosSinTitulo());
    const fallbackSpy = vi.spyOn(fallback, 'parsear');

    const parser = new AICVParser({ extractor, fallback });
    const r = await parser.parsear(archivoPDF);

    expect(mocks.extraerTextoPDF).toHaveBeenCalledOnce();
    expect(extractor.llamadas).toEqual(['Texto plano del CV']);
    expect(fallbackSpy).not.toHaveBeenCalled();
    expect(r).toBe(datosIA);
  });

  it('extrae texto de DOCX y delega al extractor IA', async () => {
    mocks.extraerTextoDOCX.mockResolvedValue('Texto DOCX');
    const datosIA = datosSinTitulo();
    const extractor = new FakeCVTextExtractor(datosIA);
    const parser = new AICVParser({ extractor, fallback: new FakeCVParser(datosSinTitulo()) });

    const r = await parser.parsear(archivoDOCX);

    expect(mocks.extraerTextoDOCX).toHaveBeenCalledOnce();
    expect(extractor.llamadas).toEqual(['Texto DOCX']);
    expect(r).toBe(datosIA);
  });

  it('cae al fallback heurístico cuando el extractor IA lanza', async () => {
    mocks.extraerTextoPDF.mockResolvedValue('Texto');
    const datosFallback = datosSinTitulo();
    const fallback = new FakeCVParser(datosFallback);
    const fallbackSpy = vi.spyOn(fallback, 'parsear');
    const logger = { warn: vi.fn() };

    const parser = new AICVParser({
      extractor: new FakeCVTextExtractor(new Error('Gemini caído')),
      fallback,
      logger,
    });
    const r = await parser.parsear(archivoPDF);

    expect(fallbackSpy).toHaveBeenCalledOnce();
    expect(logger.warn).toHaveBeenCalledOnce();
    expect(r).toBe(datosFallback);
  });

  it('cae al fallback sin llamar al extractor cuando el texto extraído está vacío', async () => {
    mocks.extraerTextoPDF.mockResolvedValue('   \n  ');
    const datosFallback = datosSinTitulo();
    const fallback = new FakeCVParser(datosFallback);
    const extractor = new FakeCVTextExtractor(datosSinTitulo());
    const fallbackSpy = vi.spyOn(fallback, 'parsear');

    const parser = new AICVParser({ extractor, fallback });
    const r = await parser.parsear(archivoPDF);

    expect(extractor.llamadas).toEqual([]);
    expect(fallbackSpy).toHaveBeenCalledOnce();
    expect(r).toBe(datosFallback);
  });
});
