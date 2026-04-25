import { describe, it, expect } from 'vitest';
import { ImportarCVDesdeArchivo } from '@application/use-cases/ImportarCVDesdeArchivo.js';
import { FakeCVParser } from './_fakes/FakeCVParser.js';
import { FormatoNoSoportadoError } from '@application/errors/FormatoNoSoportadoError.js';
import { datosCVManual } from './_fixtures.js';

describe('ImportarCVDesdeArchivo', () => {
  it('parsea PDF/DOCX y devuelve los datos extraídos sin persistir', async () => {
    const { titulo: _t, ...sinTitulo } = datosCVManual();
    const parser = new FakeCVParser(sinTitulo);
    const caso = new ImportarCVDesdeArchivo(parser);
    const datos = await caso.ejecutar({
      archivo: {
        contenido: Buffer.from('pdf-bytes'),
        mimeType: 'application/pdf',
        nombreOriginal: 'cv.pdf',
      },
    });
    expect(datos.experiencias.length).toBe(1);
    expect(datos.datosPersonales.email.valor()).toBe('juan@example.com');
  });

  it('rechaza mime no soportado', async () => {
    const { titulo: _t, ...sinTitulo } = datosCVManual();
    const caso = new ImportarCVDesdeArchivo(new FakeCVParser(sinTitulo));
    await expect(
      caso.ejecutar({
        archivo: { contenido: Buffer.from(''), mimeType: 'image/png', nombreOriginal: 'x.png' },
      }),
    ).rejects.toThrow(FormatoNoSoportadoError);
  });
});
