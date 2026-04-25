import { describe, it, expect, afterAll } from 'vitest';
import { PuppeteerPDFGenerator } from '@infrastructure/pdf-generation/PuppeteerPDFGenerator.js';
import { renderizarHTML } from '@infrastructure/pdf-generation/templates/index.js';
import {
  ContenidoCV,
  DatosPersonales,
  Educacion,
  Email,
  Experiencia,
  Habilidad,
  Idioma,
  Plantilla,
  PLANTILLAS,
} from '@domain/value-objects/index.js';

function contenidoEjemplo(): ContenidoCV {
  return ContenidoCV.crear({
    datosPersonales: DatosPersonales.crear({
      nombreCompleto: 'Edgar <Matos>',
      email: Email.crear('matos@example.com'),
      telefono: '+57 300 0000000',
      ubicacion: 'Cartagena, CO',
    }),
    experiencias: [
      Experiencia.crear({
        empresa: 'Acme & Co',
        puesto: 'Backend Engineer',
        fechaInicio: new Date('2022-01-01'),
        fechaFin: null,
        logros: ['Optimicé queries 40%', 'Migré servicio a TypeScript'],
      }),
    ],
    educacion: [
      Educacion.crear({
        institucion: 'Universidad de Cartagena',
        titulo: 'Ingeniería de Sistemas',
        fechaInicio: new Date('2014-01-01'),
        fechaFin: new Date('2019-01-01'),
      }),
    ],
    habilidades: [Habilidad.crear('TypeScript', 'avanzado')],
    idiomas: [Idioma.crear('Inglés', 'B2')],
    certificaciones: [],
  });
}

describe('renderizarHTML (router por plantilla)', () => {
  it.each([...PLANTILLAS])('renderiza la plantilla %s y escapa el contenido', (id) => {
    const html = renderizarHTML(contenidoEjemplo(), Plantilla.crear(id));
    expect(html).toContain('Edgar &lt;Matos&gt;');
    expect(html).toContain('Acme &amp; Co');
    expect(html.length).toBeGreaterThan(500);
  });

  it('cada plantilla produce HTML diferente', () => {
    const cv = contenidoEjemplo();
    const html = PLANTILLAS.map((id) => renderizarHTML(cv, Plantilla.crear(id)));
    expect(new Set(html).size).toBe(PLANTILLAS.length);
  });
});

describe('PuppeteerPDFGenerator', () => {
  const ejecutar = process.env.SKIP_PUPPETEER ? it.skip : it;
  const generador = new PuppeteerPDFGenerator();
  afterAll(async () => {
    await generador.cerrar();
  });

  ejecutar(
    'genera un Buffer PDF válido (firma %PDF) con plantilla por defecto',
    async () => {
      const buffer = await generador.generarDesdeCV(contenidoEjemplo(), Plantilla.defecto());
      expect(buffer.byteLength).toBeGreaterThan(1000);
      expect(buffer.slice(0, 4).toString('ascii')).toBe('%PDF');
    },
    60_000,
  );
});
