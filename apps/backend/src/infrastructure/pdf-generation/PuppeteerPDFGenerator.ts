import puppeteer, { type Browser } from 'puppeteer';
import { renderizarHTML } from './templates/index.js';
import type { PDFGenerator } from '../../application/ports/PDFGenerator.js';
import type { ContenidoCV } from '../../domain/value-objects/ContenidoCV.js';
import type { Plantilla } from '../../domain/value-objects/Plantilla.js';

export class PuppeteerPDFGenerator implements PDFGenerator {
  private browserPromise: Promise<Browser> | null = null;

  async generarDesdeCV(cv: ContenidoCV, plantilla: Plantilla): Promise<Buffer> {
    const html = renderizarHTML(cv, plantilla);
    const browser = await this.obtenerBrowser();
    const page = await browser.newPage();
    try {
      await page.setContent(html, { waitUntil: 'networkidle0' });
      const bytes = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: { top: '0', right: '0', bottom: '0', left: '0' },
      });
      return Buffer.from(bytes);
    } finally {
      await page.close();
    }
  }

  async cerrar(): Promise<void> {
    if (this.browserPromise) {
      const browser = await this.browserPromise;
      await browser.close();
      this.browserPromise = null;
    }
  }

  private obtenerBrowser(): Promise<Browser> {
    if (!this.browserPromise) {
      this.browserPromise = puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
      });
    }
    return this.browserPromise;
  }
}
