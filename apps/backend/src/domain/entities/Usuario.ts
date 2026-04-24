import type { Email } from '../value-objects/Email.js';
import { UsuarioId } from '../value-objects/UsuarioId.js';

const MIN_LONGITUD_NOMBRE = 2;
const LIMITE_DEFAULT = 1;

function mesReferencia(fecha: Date): string {
  const anio = fecha.getUTCFullYear();
  const mes = String(fecha.getUTCMonth() + 1).padStart(2, '0');
  return `${anio}-${mes}`;
}

function nombreValido(nombre: string): string {
  const limpio = nombre?.trim();
  if (!limpio || limpio.length < MIN_LONGITUD_NOMBRE) {
    throw new Error(`Nombre debe tener al menos ${MIN_LONGITUD_NOMBRE} caracteres.`);
  }
  return limpio;
}

export interface CrearUsuarioInput {
  email: Email;
  nombre: string;
  passwordHash: string;
  limiteUsoMensual?: number;
}

export interface ReconstituirUsuarioInput {
  id: UsuarioId;
  email: Email;
  nombre: string;
  passwordHash: string;
  fechaRegistro: Date;
  limiteUsoMensual: number;
  usosMesActual: number;
  mesActualReferencia: string;
}

export class Usuario {
  readonly id: UsuarioId;
  readonly email: Email;
  readonly fechaRegistro: Date;
  readonly limiteUsoMensual: number;
  readonly passwordHash: string;
  private _nombre: string;
  private _usosMesActual: number;
  private _mesActualReferencia: string;

  private constructor(input: ReconstituirUsuarioInput) {
    this.id = input.id;
    this.email = input.email;
    this._nombre = input.nombre;
    this.passwordHash = input.passwordHash;
    this.fechaRegistro = input.fechaRegistro;
    this.limiteUsoMensual = input.limiteUsoMensual;
    this._usosMesActual = input.usosMesActual;
    this._mesActualReferencia = input.mesActualReferencia;
  }

  static crear(input: CrearUsuarioInput, ahora: Date = new Date()): Usuario {
    const limite = input.limiteUsoMensual ?? LIMITE_DEFAULT;
    if (limite < 0) {
      throw new Error('limiteUsoMensual no puede ser negativo.');
    }
    return new Usuario({
      id: UsuarioId.generar(),
      email: input.email,
      nombre: nombreValido(input.nombre),
      passwordHash: input.passwordHash,
      fechaRegistro: ahora,
      limiteUsoMensual: limite,
      usosMesActual: 0,
      mesActualReferencia: mesReferencia(ahora),
    });
  }

  static reconstituir(input: ReconstituirUsuarioInput): Usuario {
    if (input.limiteUsoMensual < 0) {
      throw new Error('limiteUsoMensual no puede ser negativo.');
    }
    return new Usuario({ ...input, nombre: nombreValido(input.nombre) });
  }

  get nombre(): string {
    return this._nombre;
  }

  get usosMesActual(): number {
    return this._usosMesActual;
  }

  get mesActualReferencia(): string {
    return this._mesActualReferencia;
  }

  cambiarNombre(nuevo: string): void {
    this._nombre = nombreValido(nuevo);
  }

  puedeGenerarOptimizacion(ahora: Date = new Date()): boolean {
    const mes = mesReferencia(ahora);
    const usos = mes === this._mesActualReferencia ? this._usosMesActual : 0;
    return usos < this.limiteUsoMensual;
  }

  registrarUso(ahora: Date = new Date()): void {
    const mes = mesReferencia(ahora);
    if (mes !== this._mesActualReferencia) {
      this._mesActualReferencia = mes;
      this._usosMesActual = 0;
    }
    this._usosMesActual += 1;
  }
}
