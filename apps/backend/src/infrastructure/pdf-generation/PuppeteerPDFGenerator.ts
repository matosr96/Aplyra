import puppeteer, { type Browser } from 'puppeteer';
import { renderizarHTML } from './template.js';
import type { PDFGenerator } from '../../application/ports/PDFGenerator.js';
import type { ContenidoCV } from '../../domain/value-objects/ContenidoCV.js';

export class PuppeteerPDFGenerator implements PDFGenerator {
  private browserPromise: Promise<Browser> | null = null;

  async generarDesdeCV(cv: ContenidoCV): Promise<Buffer> {
    const html = renderizarHTML(cv);
    const browser = await this.obtenerBrowser();
    const page = await browser.newPage();
    try {
      await page.setContent(html, { waitUntil: 'networkidle0' });
      const bytes = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: { top: '20mm', right: '20mm', bottom: '20mm', left: '20mm' },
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
