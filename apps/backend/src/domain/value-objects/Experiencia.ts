export interface ExperienciaInput {
  empresa: string;
  puesto: string;
  fechaInicio: Date;
  fechaFin: Date | null;
  logros: string[];
}

export class Experiencia {
  readonly empresa: string;
  readonly puesto: string;
  readonly fechaInicio: Date;
  readonly fechaFin: Date | null;
  readonly logros: readonly string[];

  private constructor(input: ExperienciaInput) {
    this.empresa = input.empresa;
    this.puesto = input.puesto;
    this.fechaInicio = input.fechaInicio;
    this.fechaFin = input.fechaFin;
    this.logros = Object.freeze([...input.logros]);
  }

  static crear(input: ExperienciaInput): Experiencia {
    const empresa = input.empresa?.trim();
    const puesto = input.puesto?.trim();
    if (!empresa) throw new Error('Experiencia: empresa es obligatoria.');
    if (!puesto) throw new Error('Experiencia: puesto es obligatorio.');
    if (!(input.fechaInicio instanceof Date) || Number.isNaN(input.fechaInicio.getTime())) {
      throw new Error('Experiencia: fechaInicio inválida.');
    }
    if (input.fechaFin !== null) {
      if (!(input.fechaFin instanceof Date) || Number.isNaN(input.fechaFin.getTime())) {
        throw new Error('Experiencia: fechaFin inválida.');
      }
      if (input.fechaFin < input.fechaInicio) {
        throw new Error('Experiencia: fechaFin no puede ser anterior a fechaInicio.');
      }
    }
    return new Experiencia({
      empresa,
      puesto,
      fechaInicio: input.fechaInicio,
      fechaFin: input.fechaFin,
      logros: input.logros.filter((l) => l.trim().length > 0),
    });
  }

  obtenerTextoCompleto(): string {
    return [this.empresa, this.puesto, ...this.logros].join(' ');
  }

  mismaIdentidad(otra: Experiencia): boolean {
    return (
      this.empresa.toLowerCase() === otra.empresa.toLowerCase() &&
      this.puesto.toLowerCase() === otra.puesto.toLowerCase() &&
      this.fechaInicio.getTime() === otra.fechaInicio.getTime() &&
      (this.fechaFin?.getTime() ?? null) === (otra.fechaFin?.getTime() ?? null)
    );
  }
}
