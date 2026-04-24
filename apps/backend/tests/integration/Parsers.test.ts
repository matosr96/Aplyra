import { describe, it, expect } from 'vitest';
import { PDFCVParser } from '@infrastructure/parsers/PDFCVParser.js';
import { DOCXCVParser } from '@infrastructure/parsers/DOCXCVParser.js';
import { CVParserFacade } from '@infrastructure/parsers/CVParserFacade.js';
import { extraerDatosBasicos } from '@infrastructure/parsers/heuristicas.js';
import { FormatoNoSoportadoError } from '@application/errors/FormatoNoSoportadoError.js';

describe('extraerDatosBasicos (heurística pura)', () => {
  it('extrae nombre de la primera línea no vacía', () => {
    const r = extraerDatosBasicos('   \n\nJuan Pérez\nresto');
    expect(r.datosPersonales.nombreCompleto).toBe('Juan Pérez');
  });

  it('extrae email cuando aparece en el texto', () => {
    const r = extraerDatosBasicos('Juan\njuan@example.com\nlogros');
    expect(r.datosPersonales.email.valor()).toBe('juan@example.com');
  });

  it('usa email placeholder cuando el texto no contiene email', () => {
    const r = extraerDatosBasicos('Juan\nnada más');
    expect(r.datosPersonales.email.valor()).toBe('sin-email@aplyra.local');
  });

  it('crea una experiencia placeholder con el contenido como logro', () => {
    const r = extraerDatosBasicos('Juan\nempresa X\nlogro Y');
    expect(r.experiencias.length).toBe(1);
    expect(r.experiencias[0]?.logros[0]).toMatch(/logro Y/);
  });
});

describe('PDFCVParser', () => {
  const parser = new PDFCVParser();

  it('soporta application/pdf y rechaza otros', () => {
    expect(parser.soportaFormato('application/pdf')).toBe(true);
    expect(parser.soportaFormato('application/json')).toBe(false);
  });
});

describe('DOCXCVParser', () => {
  const parser = new DOCXCVParser();

  it('soporta el mime type oficial de DOCX y rechaza otros', () => {
    expect(
      parser.soportaFormato(
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ),
    ).toBe(true);
    expect(parser.soportaFormato('application/pdf')).toBe(false);
  });
});

describe('CVParserFacade', () => {
  const facade = new CVParserFacade([new PDFCVParser(), new DOCXCVParser()]);

  it('reporta soportaFormato según los delegados', () => {
    expect(facade.soportaFormato('application/pdf')).toBe(true);
    expect(
      facade.soportaFormato(
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ),
    ).toBe(true);
    expect(facade.soportaFormato('image/png')).toBe(false);
  });

  it('lanza FormatoNoSoportadoError cuando ningún delegado lo soporta', async () => {
    await expect(
      facade.parsear({
        contenido: Buffer.from(''),
        mimeType: 'image/png',
        nombreOriginal: 'cv.png',
      }),
    ).rejects.toThrow(FormatoNoSoportadoError);
  });
});
