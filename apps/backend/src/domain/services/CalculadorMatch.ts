import { AnalisisMatch } from '../entities/AnalisisMatch.js';
import { MatchScore } from '../value-objects/MatchScore.js';
import type { ContenidoCV } from '../value-objects/ContenidoCV.js';
import type { Curriculum } from '../entities/Curriculum.js';
import type { OfertaTrabajo } from '../entities/OfertaTrabajo.js';
import type { CalculadorDeMatch, ExtractorPalabrasClave } from './contratos.js';

const PESO_HABILIDADES = 0.6;
const PESO_EXPERIENCIA = 0.3;
const PESO_EDUCACION = 0.1;

interface DesglosePorSeccion {
  habilidades: ReadonlySet<string>;
  experiencia: ReadonlySet<string>;
  educacion: ReadonlySet<string>;
}

function porcentajeCobertura(
  disponibles: ReadonlySet<string>,
  objetivo: ReadonlySet<string>,
): number {
  if (objetivo.size === 0) return 100;
  let aciertos = 0;
  for (const k of objetivo) {
    if (disponibles.has(k)) aciertos += 1;
  }
  return (aciertos / objetivo.size) * 100;
}

function aSetMinusculas(palabras: readonly string[]): Set<string> {
  return new Set(palabras.map((p) => p.toLowerCase()));
}

export class CalculadorMatch implements CalculadorDeMatch {
  constructor(private readonly extractor: ExtractorPalabrasClave) {}

  calcular(curriculum: Curriculum, oferta: OfertaTrabajo): AnalisisMatch {
    return this.evaluar(curriculum.contenido, oferta).analisisDe(curriculum.id, oferta.id);
  }

  calcularScore(contenido: ContenidoCV, oferta: OfertaTrabajo): MatchScore {
    return this.evaluar(contenido, oferta).score;
  }

  private evaluar(contenido: ContenidoCV, oferta: OfertaTrabajo): EvaluacionInterna {
    const objetivo = aSetMinusculas(oferta.keywordsExtraidas);
    const desglose: DesglosePorSeccion = {
      habilidades: aSetMinusculas(contenido.habilidades.map((h) => h.nombre)),
      experiencia: aSetMinusculas(
        this.extractor.extraerDe(
          contenido.experiencias.map((e) => e.obtenerTextoCompleto()).join(' '),
        ),
      ),
      educacion: aSetMinusculas(
        this.extractor.extraerDe(
          contenido.educacion.map((e) => e.obtenerTextoCompleto()).join(' '),
        ),
      ),
    };

    const total =
      PESO_HABILIDADES * porcentajeCobertura(desglose.habilidades, objetivo) +
      PESO_EXPERIENCIA * porcentajeCobertura(desglose.experiencia, objetivo) +
      PESO_EDUCACION * porcentajeCobertura(desglose.educacion, objetivo);

    return new EvaluacionInterna(MatchScore.crear(total), objetivo, desglose);
  }
}

class EvaluacionInterna {
  constructor(
    readonly score: MatchScore,
    private readonly objetivo: ReadonlySet<string>,
    private readonly desglose: DesglosePorSeccion,
  ) {}

  analisisDe(curriculumId: AnalisisMatchIds[0], ofertaId: AnalisisMatchIds[1]): AnalisisMatch {
    const encontradas: string[] = [];
    const faltantes: string[] = [];
    for (const k of this.objetivo) {
      if (
        this.desglose.habilidades.has(k) ||
        this.desglose.experiencia.has(k) ||
        this.desglose.educacion.has(k)
      ) {
        encontradas.push(k);
      } else {
        faltantes.push(k);
      }
    }
    const sugerencias = new Map<string, readonly string[]>();
    if (faltantes.length > 0) {
      sugerencias.set('habilidades', faltantes.slice(0, 5));
    }
    return AnalisisMatch.crear({
      curriculumId,
      ofertaId,
      score: this.score,
      keywordsEncontradas: encontradas,
      keywordsFaltantes: faltantes,
      sugerenciasPorSeccion: sugerencias,
    });
  }
}

type AnalisisMatchIds = Parameters<typeof AnalisisMatch.crear>[0] extends infer P
  ? P extends { curriculumId: infer C; ofertaId: infer O }
    ? [C, O]
    : never
  : never;
