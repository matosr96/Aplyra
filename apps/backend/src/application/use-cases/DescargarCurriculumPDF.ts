import { CurriculumNoEncontradoError } from '../../domain/errors/CurriculumNoEncontradoError.js';
import { CurriculumOptimizadoId } from '../../domain/value-objects/CurriculumOptimizadoId.js';
import { NoAutorizadoError } from '../../domain/errors/NoAutorizadoError.js';
import { UsuarioId } from '../../domain/value-objects/UsuarioId.js';
import type { CurriculumOptimizadoRepository } from '../ports/CurriculumOptimizadoRepository.js';
import type { PDFGenerator } from '../ports/PDFGenerator.js';

export interface DescargarCurriculumPDFInput {
  usuarioId: string;
  curriculumOptimizadoId: string;
}

export class DescargarCurriculumPDF {
  constructor(
    private readonly optimizados: CurriculumOptimizadoRepository,
    private readonly pdf: PDFGenerator,
  ) {}

  async ejecutar(input: DescargarCurriculumPDFInput): Promise<Buffer> {
    const usuarioId = UsuarioId.desdeString(input.usuarioId);
    const cv = await this.optimizados.buscarPorId(
      CurriculumOptimizadoId.desdeString(input.curriculumOptimizadoId),
    );
    if (!cv) throw new CurriculumNoEncontradoError(input.curriculumOptimizadoId);
    if (!cv.usuarioId.equals(usuarioId)) throw new NoAutorizadoError();
    return this.pdf.generarDesdeCV(cv.contenidoOptimizado);
  }
}
