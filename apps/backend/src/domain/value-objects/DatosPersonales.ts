import type { Email } from './Email.js';

export interface DatosPersonalesInput {
  nombreCompleto: string;
  email: Email;
  telefono?: string | null;
  ubicacion?: string | null;
  linkedin?: string | null;
  github?: string | null;
  portfolio?: string | null;
}

export class DatosPersonales {
  readonly nombreCompleto: string;
  readonly email: Email;
  readonly telefono: string | null;
  readonly ubicacion: string | null;
  readonly linkedin: string | null;
  readonly github: string | null;
  readonly portfolio: string | null;

  private constructor(input: Required<DatosPersonalesInput>) {
    this.nombreCompleto = input.nombreCompleto;
    this.email = input.email;
    this.telefono = input.telefono;
    this.ubicacion = input.ubicacion;
    this.linkedin = input.linkedin;
    this.github = input.github;
    this.portfolio = input.portfolio;
  }

  static crear(input: DatosPersonalesInput): DatosPersonales {
    const nombre = input.nombreCompleto?.trim() ?? '';
    if (nombre.length < 2) {
      throw new Error('Nombre completo debe tener al menos 2 caracteres.');
    }
    return new DatosPersonales({
      nombreCompleto: nombre,
      email: input.email,
      telefono: input.telefono ?? null,
      ubicacion: input.ubicacion ?? null,
      linkedin: input.linkedin ?? null,
      github: input.github ?? null,
      portfolio: input.portfolio ?? null,
    });
  }

  obtenerTextoCompleto(): string {
    return [this.nombreCompleto, this.email.valor(), this.ubicacion]
      .filter((v): v is string => Boolean(v))
      .join(' ');
  }
}
