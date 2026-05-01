import { ContenidoCV } from '../../domain/value-objects/ContenidoCV.js';
import { CurriculumOptimizado } from '../../domain/entities/CurriculumOptimizado.js';
import { CurriculumNoEncontradoError } from '../../domain/errors/CurriculumNoEncontradoError.js';
import { LimiteUsoExcedidoError } from '../../domain/errors/LimiteUsoExcedidoError.js';
import { UsuarioNoEncontradoError } from '../../domain/errors/UsuarioNoEncontradoError.js';
import { OfertaId } from '../../domain/value-objects/OfertaId.js';
import { Plantilla } from '../../domain/value-objects/Plantilla.js';
import { UsuarioId } from '../../domain/value-objects/UsuarioId.js';
import { asegurarPropietario } from '../policies/autorizar.js';
import type { CalculadorMatch } from '../../domain/services/CalculadorMatch.js';
import type { ValidadorDeIntegridad } from '../../domain/services/contratos.js';
import type { OfertaTrabajo } from '../../domain/entities/OfertaTrabajo.js';
import type { AnalisisDetalladoPersistido } from '../../domain/entities/RegistroAnalisisMatch.js';
import type { AIProvider, IdiomaCV } from '../ports/AIProvider.js';
import type { AnalisisMatchIAResultado, AnalizadorMatchIA } from '../ports/AnalizadorMatchIA.js';
import type { AsesorMatchIA, AsesoriaMatchIAResultado } from '../ports/AsesorMatchIA.js';
import type { CurriculumOptimizadoRepository } from '../ports/CurriculumOptimizadoRepository.js';
import type { CurriculumRepository } from '../ports/CurriculumRepository.js';
import type { OfertaTrabajoRepository } from '../ports/OfertaTrabajoRepository.js';
import type { UsuarioRepository } from '../ports/UsuarioRepository.js';

export interface GenerarCurriculumOptimizadoInput {
  usuarioId: string;
  ofertaId: string;
  idioma?: IdiomaCV;
  plantilla?: string;
}

export interface GenerarCurriculumOptimizadoOutput {
  curriculumOptimizadoId: string;
  scoreOriginal: number;
  scoreOptimizado: number;
  mejoraPct: number;
  plantilla: string;
  fechaGeneracion: string;
  analisisDetallado?: AsesoriaMatchIAResultado;
}

export interface Logger {
  warn(mensaje: string, meta?: Record<string, unknown>): void;
}

export interface GenerarCurriculumOptimizadoDeps {
  usuarios: UsuarioRepository;
  curriculums: CurriculumRepository;
  ofertas: OfertaTrabajoRepository;
  optimizados: CurriculumOptimizadoRepository;
  ai: AIProvider;
  calculador: CalculadorMatch;
  validador: ValidadorDeIntegridad;
  analizadorIA?: AnalizadorMatchIA;
  asesorIA?: AsesorMatchIA;
  logger?: Logger;
}

export class GenerarCurriculumOptimizado {
  private readonly usuarios: UsuarioRepository;
  private readonly curriculums: CurriculumRepository;
  private readonly ofertas: OfertaTrabajoRepository;
  private readonly optimizados: CurriculumOptimizadoRepository;
  private readonly ai: AIProvider;
  private readonly calculador: CalculadorMatch;
  private readonly validador: ValidadorDeIntegridad;
  private readonly analizadorIA?: AnalizadorMatchIA;
  private readonly asesorIA?: AsesorMatchIA;
  private readonly logger?: Logger;

  constructor(deps: GenerarCurriculumOptimizadoDeps) {
    this.usuarios = deps.usuarios;
    this.curriculums = deps.curriculums;
    this.ofertas = deps.ofertas;
    this.optimizados = deps.optimizados;
    this.ai = deps.ai;
    this.calculador = deps.calculador;
    this.validador = deps.validador;
    if (deps.analizadorIA) this.analizadorIA = deps.analizadorIA;
    if (deps.asesorIA) this.asesorIA = deps.asesorIA;
    if (deps.logger) this.logger = deps.logger;
  }

  async ejecutar(
    input: GenerarCurriculumOptimizadoInput,
  ): Promise<GenerarCurriculumOptimizadoOutput> {
    const usuarioId = UsuarioId.desdeString(input.usuarioId);
    const usuario = await this.usuarios.buscarPorId(usuarioId);
    if (!usuario) throw new UsuarioNoEncontradoError(input.usuarioId);
    if (!usuario.puedeGenerarOptimizacion()) {
      throw new LimiteUsoExcedidoError(usuario.usosMesActual, usuario.limiteUsoMensual);
    }

    const cv = (await this.curriculums.listarPorUsuario(usuarioId))[0];
    if (!cv) throw new CurriculumNoEncontradoError(input.usuarioId);

    const oferta = asegurarPropietario(
      await this.ofertas.buscarPorId(OfertaId.desdeString(input.ofertaId)),
      usuarioId,
      () => new CurriculumNoEncontradoError(input.ofertaId),
    );

    const plantilla = input.plantilla ? Plantilla.crear(input.plantilla) : Plantilla.defecto();
    const analisisOriginal = this.calculador.calcular(cv, oferta);

    const contenidoOptimizado = await this.ai.optimizarCurriculum({
      curriculumOriginal: cv.contenido,
      descripcionOferta: oferta.descripcion,
      keywordsObjetivo: oferta.keywordsExtraidas,
      idioma: input.idioma ?? 'es',
    });

    const contenidoNormalizado = ContenidoCV.crear({
      datosPersonales: contenidoOptimizado.datosPersonales,
      experiencias: [...contenidoOptimizado.experiencias],
      educacion: [...contenidoOptimizado.educacion],
      habilidades: [...contenidoOptimizado.habilidades],
      idiomas: [...contenidoOptimizado.idiomas],
      certificaciones: [...contenidoOptimizado.certificaciones],
    });

    const scoreOptimizado = this.calculador.calcularScore(contenidoNormalizado, oferta);
    const detallado = await this.intentarAsesoriaSobreOptimizado(contenidoNormalizado, oferta);

    const cvOpt = CurriculumOptimizado.crear(
      {
        curriculumOrigenId: cv.id,
        ofertaId: oferta.id,
        usuarioId,
        contenidoOrigen: cv.contenido,
        contenidoOptimizado: contenidoNormalizado,
        scoreOriginal: analisisOriginal.score,
        scoreOptimizado,
        plantilla,
        ...(detallado && {
          analisisDetallado: detallado as unknown as AnalisisDetalladoPersistido,
        }),
      },
      this.validador,
    );

    await this.optimizados.guardar(cvOpt);
    usuario.registrarUso();
    await this.usuarios.guardar(usuario);

    const output: GenerarCurriculumOptimizadoOutput = {
      curriculumOptimizadoId: cvOpt.id.valor(),
      scoreOriginal: cvOpt.scoreOriginal.valor(),
      scoreOptimizado: cvOpt.scoreOptimizado.valor(),
      mejoraPct: cvOpt.obtenerMejoraPct(),
      plantilla: cvOpt.plantilla.valor(),
      fechaGeneracion: cvOpt.fechaGeneracion.toISOString(),
    };
    if (detallado) output.analisisDetallado = detallado;
    return output;
  }

  private async intentarAsesoriaSobreOptimizado(
    contenido: ContenidoCV,
    oferta: OfertaTrabajo,
  ): Promise<AsesoriaMatchIAResultado | undefined> {
    if (!this.analizadorIA || !this.asesorIA) return undefined;
    let base: AnalisisMatchIAResultado;
    try {
      base = await this.analizadorIA.analizar({
        curriculum: contenido,
        descripcionOferta: oferta.descripcion,
      });
    } catch (err) {
      this.logger?.warn('GenerarCurriculumOptimizado: análisis base IA del optimizado falló.', {
        error: err instanceof Error ? err.message : String(err),
      });
      return undefined;
    }
    try {
      return await this.asesorIA.asesorar({
        curriculum: contenido,
        descripcionOferta: oferta.descripcion,
        analisisBase: base,
      });
    } catch (err) {
      this.logger?.warn('GenerarCurriculumOptimizado: asesoría IA del optimizado falló.', {
        error: err instanceof Error ? err.message : String(err),
      });
      return undefined;
    }
  }
}
