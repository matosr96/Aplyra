import { AnalisisMatch } from '../entities/AnalisisMatch.js';
import { MatchScore } from '../value-objects/MatchScore.js';
import type { Curriculum } from '../entities/Curriculum.js';
import type { OfertaTrabajo } from '../entities/OfertaTrabajo.js';
import type { CalculadorDeMatch, ExtractorPalabrasClave } from './contratos.js';

const PESO_HABILIDADES = 0.6;
const PESO_EXPERIENCIA = 0.3;
const PESO_EDUCACION = 0.1;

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
    const objetivo = aSetMinusculas(oferta.keywordsExtraidas);
    const habilidades = aSetMinusculas(curriculum.habilidades.map((h) => h.nombre));
    const experienciaTexto = curriculum.experiencias.map((e) => e.obtenerTextoCompleto()).join(' ');
    const educacionTexto = curriculum.educacion.map((e) => e.obtenerTextoCompleto()).join(' ');
    const palabrasExperiencia = aSetMinusculas(this.extractor.extraerDe(experienciaTexto));
    const palabrasEducacion = aSetMinusculas(this.extractor.extraerDe(educacionTexto));

    const scoreSkills = porcentajeCobertura(habilidades, objetivo);
    const scoreExp = porcentajeCobertura(palabrasExperiencia, objetivo);
    const scoreEdu = porcentajeCobertura(palabrasEducacion, objetivo);
    const total =
      PESO_HABILIDADES * scoreSkills + PESO_EXPERIENCIA * scoreExp + PESO_EDUCACION * scoreEdu;

    const encontradas: string[] = [];
    const faltantes: string[] = [];
    for (const k of objetivo) {
      if (habilidades.has(k) || palabrasExperiencia.has(k) || palabrasEducacion.has(k)) {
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
      curriculumId: curriculum.id,
      ofertaId: oferta.id,
      score: MatchScore.crear(total),
      keywordsEncontradas: encontradas,
      keywordsFaltantes: faltantes,
      sugerenciasPorSeccion: sugerencias,
    });
  }
}
