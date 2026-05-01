import { CalculadorSimilitudOfertas } from '../../domain/services/CalculadorSimilitudOfertas.js';
import { CurriculumNoEncontradoError } from '../../domain/errors/CurriculumNoEncontradoError.js';
import { OfertaId } from '../../domain/value-objects/OfertaId.js';
import { RegistroAnalisisMatch } from '../../domain/entities/RegistroAnalisisMatch.js';
import { UsuarioId } from '../../domain/value-objects/UsuarioId.js';
import { asegurarPropietario } from '../policies/autorizar.js';
import type { CalculadorDeMatch } from '../../domain/services/contratos.js';
import type { Curriculum } from '../../domain/entities/Curriculum.js';
import type { OfertaTrabajo } from '../../domain/entities/OfertaTrabajo.js';
import type { AnalisisDetalladoPersistido } from '../../domain/entities/RegistroAnalisisMatch.js';
import type { AnalisisMatchIAResultado, AnalizadorMatchIA } from '../ports/AnalizadorMatchIA.js';
import type { AsesorMatchIA, AsesoriaMatchIAResultado } from '../ports/AsesorMatchIA.js';
import type { CurriculumRepository } from '../ports/CurriculumRepository.js';
import type { HashCalculator } from '../ports/HashCalculator.js';
import type { OfertaTrabajoRepository } from '../ports/OfertaTrabajoRepository.js';
import type { RegistroAnalisisMatchRepository } from '../ports/RegistroAnalisisMatchRepository.js';

const TTL_DIAS = 30;
const UMBRAL_SIMILITUD = 0.6;

export interface AnalizarMatchInput {
  usuarioId: string;
  ofertaId: string;
}

export interface ReutilizacionAnalisis {
  registroId: string;
  ofertaSimilarId: string;
  ofertaSimilarTitulo: string;
  similitud: number;
  edadDias: number;
  conteoReusos: number;
}

export interface AnalizarMatchOutput {
  score: number;
  keywordsEncontradas: readonly string[];
  keywordsFaltantes: readonly string[];
  sugerenciasPorSeccion: Record<string, readonly string[]>;
  analisisDetallado?: AsesoriaMatchIAResultado;
  reutilizado?: ReutilizacionAnalisis;
}

export interface Logger {
  warn(mensaje: string, meta?: Record<string, unknown>): void;
}

export interface AnalizarMatchDeps {
  curriculums: CurriculumRepository;
  ofertas: OfertaTrabajoRepository;
  calculador: CalculadorDeMatch;
  analizadorIA?: AnalizadorMatchIA;
  asesorIA?: AsesorMatchIA;
  registros?: RegistroAnalisisMatchRepository;
  hasher?: HashCalculator;
  logger?: Logger;
}

export class AnalizarMatch {
  private readonly curriculums: CurriculumRepository;
  private readonly ofertas: OfertaTrabajoRepository;
  private readonly calculador: CalculadorDeMatch;
  private readonly analizadorIA?: AnalizadorMatchIA;
  private readonly asesorIA?: AsesorMatchIA;
  private readonly registros?: RegistroAnalisisMatchRepository;
  private readonly hasher?: HashCalculator;
  private readonly logger?: Logger;

  constructor(deps: AnalizarMatchDeps) {
    this.curriculums = deps.curriculums;
    this.ofertas = deps.ofertas;
    this.calculador = deps.calculador;
    if (deps.analizadorIA) this.analizadorIA = deps.analizadorIA;
    if (deps.asesorIA) this.asesorIA = deps.asesorIA;
    if (deps.registros) this.registros = deps.registros;
    if (deps.hasher) this.hasher = deps.hasher;
    if (deps.logger) this.logger = deps.logger;
  }

  async ejecutar(input: AnalizarMatchInput): Promise<AnalizarMatchOutput> {
    const usuarioId = UsuarioId.desdeString(input.usuarioId);
    const cv = (await this.curriculums.listarPorUsuario(usuarioId))[0];
    if (!cv) throw new CurriculumNoEncontradoError(input.usuarioId);

    const oferta = asegurarPropietario(
      await this.ofertas.buscarPorId(OfertaId.desdeString(input.ofertaId)),
      usuarioId,
      () => new CurriculumNoEncontradoError(input.ofertaId),
    );

    const reuso = await this.intentarReutilizar(usuarioId, cv, oferta);
    if (reuso) return reuso;

    const base = await this.obtenerAnalisisBase(cv, oferta);
    const detallado = await this.intentarAsesoria(cv, oferta, base.iaResultado);

    if (detallado && base.iaResultado && this.registros && this.hasher) {
      await this.persistir(usuarioId, cv, oferta, base, detallado);
    }

    const output: AnalizarMatchOutput = {
      score: base.score,
      keywordsEncontradas: base.keywordsEncontradas,
      keywordsFaltantes: base.keywordsFaltantes,
      sugerenciasPorSeccion: base.sugerenciasPorSeccion,
    };
    if (detallado) output.analisisDetallado = detallado;
    return output;
  }

  private async intentarReutilizar(
    usuarioId: UsuarioId,
    cv: Curriculum,
    oferta: OfertaTrabajo,
  ): Promise<AnalizarMatchOutput | null> {
    if (!this.registros || !this.hasher) return null;
    const hashCV = this.hasher.hashearContenidoCV(cv.contenido);
    const candidatos = await this.registros.buscarCandidatosVigentes(usuarioId, hashCV, TTL_DIAS);
    if (candidatos.length === 0) return null;

    let mejor: { registro: (typeof candidatos)[number]; similitud: number } | null = null;
    for (const c of candidatos) {
      const sim = CalculadorSimilitudOfertas.jaccard(c.keywordsOferta, oferta.keywordsExtraidas);
      if (sim >= UMBRAL_SIMILITUD && (!mejor || sim > mejor.similitud)) {
        mejor = { registro: c, similitud: sim };
      }
    }
    if (!mejor) return null;

    mejor.registro.registrarReuso();
    await this.registros.guardar(mejor.registro);

    return {
      score: mejor.registro.analisisBase.score,
      keywordsEncontradas: mejor.registro.analisisBase.keywordsEncontradas,
      keywordsFaltantes: mejor.registro.analisisBase.keywordsFaltantes,
      sugerenciasPorSeccion: mejor.registro.analisisBase.sugerenciasPorSeccion,
      analisisDetallado: mejor.registro.analisisDetallado as unknown as AsesoriaMatchIAResultado,
      reutilizado: {
        registroId: mejor.registro.id.valor(),
        ofertaSimilarId: mejor.registro.ofertaIdOriginal.valor(),
        ofertaSimilarTitulo: mejor.registro.tituloOferta,
        similitud: Math.round(mejor.similitud * 100) / 100,
        edadDias: mejor.registro.edadEnDias(),
        conteoReusos: mejor.registro.conteoReusos,
      },
    };
  }

  private async persistir(
    usuarioId: UsuarioId,
    cv: Curriculum,
    oferta: OfertaTrabajo,
    base: AnalisisBase,
    detallado: AsesoriaMatchIAResultado,
  ): Promise<void> {
    if (!this.registros || !this.hasher) return;
    try {
      const registro = RegistroAnalisisMatch.crear({
        usuarioId,
        curriculumId: cv.id,
        hashCV: this.hasher.hashearContenidoCV(cv.contenido),
        ofertaIdOriginal: oferta.id,
        tituloOferta: oferta.titulo,
        keywordsOferta: oferta.keywordsExtraidas,
        analisisBase: {
          score: base.score,
          keywordsEncontradas: base.keywordsEncontradas,
          keywordsFaltantes: base.keywordsFaltantes,
          sugerenciasPorSeccion: base.sugerenciasPorSeccion,
        },
        analisisDetallado: detallado as unknown as AnalisisDetalladoPersistido,
      });
      await this.registros.guardar(registro);
    } catch (err) {
      this.logger?.warn('AnalizarMatch: persistencia del registro falló.', {
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  private async obtenerAnalisisBase(cv: Curriculum, oferta: OfertaTrabajo): Promise<AnalisisBase> {
    if (this.analizadorIA) {
      try {
        const r = await this.analizadorIA.analizar({
          curriculum: cv.contenido,
          descripcionOferta: oferta.descripcion,
        });
        return {
          score: r.score,
          keywordsEncontradas: r.keywordsEncontradas,
          keywordsFaltantes: r.keywordsFaltantes,
          sugerenciasPorSeccion: Object.fromEntries(r.sugerenciasPorSeccion),
          iaResultado: r,
        };
      } catch (err) {
        this.logger?.warn('AnalizarMatch: análisis IA falló, usando heurístico.', {
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }
    return this.analizarHeuristico(cv, oferta);
  }

  private async intentarAsesoria(
    cv: Curriculum,
    oferta: OfertaTrabajo,
    iaResultado?: AnalisisMatchIAResultado,
  ): Promise<AsesoriaMatchIAResultado | undefined> {
    if (!this.asesorIA || !iaResultado) return undefined;
    try {
      return await this.asesorIA.asesorar({
        curriculum: cv.contenido,
        descripcionOferta: oferta.descripcion,
        analisisBase: iaResultado,
      });
    } catch (err) {
      this.logger?.warn('AnalizarMatch: asesoría IA falló, devolviendo solo análisis base.', {
        error: err instanceof Error ? err.message : String(err),
      });
      return undefined;
    }
  }

  private analizarHeuristico(cv: Curriculum, oferta: OfertaTrabajo): AnalisisBase {
    const analisis = this.calculador.calcular(cv, oferta);
    return {
      score: analisis.score.valor(),
      keywordsEncontradas: analisis.keywordsEncontradas,
      keywordsFaltantes: analisis.keywordsFaltantes,
      sugerenciasPorSeccion: Object.fromEntries(analisis.sugerenciasPorSeccion),
    };
  }
}

interface AnalisisBase {
  score: number;
  keywordsEncontradas: readonly string[];
  keywordsFaltantes: readonly string[];
  sugerenciasPorSeccion: Record<string, readonly string[]>;
  iaResultado?: AnalisisMatchIAResultado;
}
