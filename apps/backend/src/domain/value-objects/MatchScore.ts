import { MatchScoreInvalidoError } from '../errors/MatchScoreInvalidoError.js';

const UMBRAL_BAJO = 40;
const UMBRAL_ACEPTABLE = 70;
const UMBRAL_EXCELENTE = 90;

export class MatchScore {
  private readonly _valor: number;

  private constructor(valor: number) {
    this._valor = valor;
  }

  static crear(valor: number): MatchScore {
    if (typeof valor !== 'number' || Number.isNaN(valor) || valor < 0 || valor > 100) {
      throw new MatchScoreInvalidoError(valor);
    }
    return new MatchScore(Math.round(valor * 100) / 100);
  }

  valor(): number {
    return this._valor;
  }

  esBajo(): boolean {
    return this._valor < UMBRAL_BAJO;
  }

  esAceptable(): boolean {
    return this._valor >= UMBRAL_ACEPTABLE;
  }

  esExcelente(): boolean {
    return this._valor >= UMBRAL_EXCELENTE;
  }

  equals(otro: MatchScore): boolean {
    return this._valor === otro._valor;
  }
}
