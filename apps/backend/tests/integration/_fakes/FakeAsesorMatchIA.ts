import type {
  AsesorMatchIA,
  AsesoriaMatchIAInput,
  AsesoriaMatchIAResultado,
} from '@application/ports/AsesorMatchIA.js';

export function asesoriaPlaceholder(): AsesoriaMatchIAResultado {
  return {
    veredicto: {
      nivelEncaje: 'medio',
      recomendacion: 'aplicar_con_ajustes',
      razonBreve: 'Encaje parcial; ajusta la sección de habilidades.',
    },
    resumenEjecutivo: 'El candidato cubre las competencias centrales pero faltan dos clave.',
    alineacionSeniority: {
      nivelDetectadoCV: 'Profesional con ~3 años de experiencia',
      nivelRequeridoOferta: 'Profesional con 3-5 años',
      brecha: 'alineado',
    },
    fortalezasClave: [
      {
        titulo: 'Experiencia en el sector',
        evidenciaCV: 'Trabajaste 2 años en una empresa similar.',
        porQueImporta: 'La oferta valora familiaridad con el dominio.',
      },
    ],
    brechasCriticas: [
      {
        titulo: 'Falta competencia X',
        severidad: 'alta',
        impacto: 'Es un requisito explícito de la oferta.',
        comoMitigar: 'Toma un curso corto o realiza un proyecto demostrativo.',
      },
    ],
    riesgosATS: [
      {
        tipo: 'keyword_ausente',
        descripcion: 'No mencionas la competencia X.',
        correccion: 'Inclúyela en habilidades si la has practicado.',
      },
    ],
    planDeAccion: [
      {
        orden: 1,
        accion: 'Añade la competencia X a habilidades.',
        seccionCV: 'habilidades',
        impacto: 'alto',
        esfuerzo: 'rapido',
      },
    ],
    skillsTransferibles: [
      {
        skill: 'Atención al cliente',
        aprovechamiento: 'Útil para la interacción con stakeholders del rol.',
      },
    ],
    preguntasEntrevistaProbables: [
      '¿Cómo has aplicado X en proyectos previos?',
      'Cuéntame de una vez que lideraste un equipo pequeño.',
    ],
    ganchoNarrativo:
      'Mi trayectoria en el sector me permite aportar contexto inmediato a los retos de esta posición.',
  };
}

export class FakeAsesorMatchIA implements AsesorMatchIA {
  readonly llamadas: AsesoriaMatchIAInput[] = [];

  constructor(
    private readonly resultado: AsesoriaMatchIAResultado | Error = asesoriaPlaceholder(),
  ) {}

  async asesorar(input: AsesoriaMatchIAInput): Promise<AsesoriaMatchIAResultado> {
    this.llamadas.push(input);
    if (this.resultado instanceof Error) throw this.resultado;
    return this.resultado;
  }
}
