import type { ContenidoCV } from '../value-objects/ContenidoCV.js';
import type { Curriculum } from '../entities/Curriculum.js';
import type { OfertaTrabajo } from '../entities/OfertaTrabajo.js';
import type { AnalisisMatch } from '../entities/AnalisisMatch.js';
import type { ResultadoValidacion } from '../entities/Curriculum.js';

export interface ExtractorPalabrasClave {
  extraerDe(texto: string): string[];
}

export interface CalculadorDeMatch {
  calcular(curriculum: Curriculum, oferta: OfertaTrabajo): AnalisisMatch;
}

export interface ValidadorDeIntegridad {
  validar(origen: ContenidoCV, optimizado: ContenidoCV): ResultadoValidacion;
}

export type { ResumenCambios } from './ComparadorCV.js';
