import mammoth from 'mammoth';
import pdfParse from 'pdf-parse/lib/pdf-parse.js';

export const MIME_PDF = 'application/pdf';
export const MIME_DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

export async function extraerTextoPDF(contenido: Buffer): Promise<string> {
  const resultado = (await pdfParse(contenido)) as { text: string };
  return resultado.text;
}

export async function extraerTextoDOCX(contenido: Buffer): Promise<string> {
  const { value } = await mammoth.extractRawText({ buffer: contenido });
  return value;
}
