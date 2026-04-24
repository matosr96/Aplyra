export interface EducacionInput {
  institucion: string;
  titulo: string;
  fechaInicio: Date;
  fechaFin: Date | null;
}

export class Educacion {
  readonly institucion: string;
  readonly titulo: string;
  readonly fechaInicio: Date;
  readonly fechaFin: Date | null;

  private constructor(input: EducacionInput) {
    this.institucion = input.institucion;
    this.titulo = input.titulo;
    this.fechaInicio = input.fechaInicio;
    this.fechaFin = input.fechaFin;
  }

  static crear(input: EducacionInput): Educacion {
    const institucion = input.institucion?.trim();
    const titulo = input.titulo?.trim();
    if (!institucion) throw new Error('Educacion: institucion es obligatoria.');
    if (!titulo) throw new Error('Educacion: titulo es obligatorio.');
    if (!(input.fechaInicio instanceof Date) || Number.isNaN(input.fechaInicio.getTime())) {
      throw new Error('Educacion: fechaInicio inválida.');
    }
    if (input.fechaFin !== null) {
      if (!(input.fechaFin instanceof Date) || Number.isNaN(input.fechaFin.getTime())) {
        throw new Error('Educacion: fechaFin inválida.');
      }
      if (input.fechaFin < input.fechaInicio) {
        throw new Error('Educacion: fechaFin no puede ser anterior a fechaInicio.');
      }
    }
    return new Educacion({
      institucion,
      titulo,
      fechaInicio: input.fechaInicio,
      fechaFin: input.fechaFin,
    });
  }

  obtenerTextoCompleto(): string {
    return `${this.institucion} ${this.titulo}`;
  }

  mismaIdentidad(otra: Educacion): boolean {
    return (
      this.institucion.toLowerCase() === otra.institucion.toLowerCase() &&
      this.titulo.toLowerCase() === otra.titulo.toLowerCase()
    );
  }
}
