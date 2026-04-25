import { CurriculumNoEncontradoError } from '../../domain/errors/CurriculumNoEncontradoError.js';
import { CurriculumOptimizadoId } from '../../domain/value-objects/CurriculumOptimizadoId.js';
import { UsuarioId } from '../../domain/value-objects/UsuarioId.js';
import { asegurarPropietario } from '../policies/autorizar.js';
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
    const cv = asegurarPropietario(
      await this.optimizados.buscarPorId(
        CurriculumOptimizadoId.desdeString(input.curriculumOptimizadoId),
      ),
      UsuarioId.desdeString(input.usuarioId),
      () => new CurriculumNoEncontradoError(input.curriculumOptimizadoId),
    );
    return this.pdf.generarDesdeCV(cv.contenidoOptimizado, cv.plantilla);
  }
}
