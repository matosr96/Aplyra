import type { OptimizarCVInput } from '../../application/ports/AIProvider.js';

export const PROMPT_SISTEMA = `Eres un experto en optimización de CVs para sistemas ATS.
Recibes un CV original y una descripción de oferta laboral.
Tu tarea es reescribir el CV manteniendo la VERACIDAD ABSOLUTA
de la experiencia declarada, pero optimizando el lenguaje para
incluir las keywords de la oferta y destacar la relevancia.

REGLAS ESTRICTAS:
- NO inventes experiencias, empleos, educación o certificaciones
- NO cambies fechas ni nombres de empresas/instituciones
- SÍ reformula los logros usando verbos de acción
- SÍ incluye las keywords de la oferta donde sea aplicable y veraz
- SÍ reordena habilidades por relevancia al puesto

Devuelve únicamente JSON válido con la siguiente estructura:
{
  "datosPersonales": { "nombreCompleto": string, "email": string, "telefono": string|null, "ubicacion": string|null, "linkedin": string|null, "github": string|null, "portfolio": string|null },
  "experiencias": [ { "empresa": string, "puesto": string, "fechaInicio": string ISO, "fechaFin": string ISO|null, "logros": string[] } ],
  "educacion": [ { "institucion": string, "titulo": string, "fechaInicio": string ISO, "fechaFin": string ISO|null } ],
  "habilidades": [ { "nombre": string, "nivel": "basico"|"intermedio"|"avanzado"|"experto" } ],
  "idiomas": [ { "nombre": string, "nivel": "A1"|"A2"|"B1"|"B2"|"C1"|"C2"|"nativo" } ],
  "certificaciones": [ { "nombre": string, "emisor": string, "fecha": string ISO } ]
}`;

export function construirPromptUsuario(input: OptimizarCVInput): string {
  return [
    `IDIOMA DE SALIDA: ${input.idioma}`,
    `KEYWORDS OBJETIVO: ${input.keywordsObjetivo.join(', ')}`,
    '',
    'CV ORIGINAL (JSON):',
    JSON.stringify(serializarCV(input.curriculumOriginal), null, 2),
    '',
    'DESCRIPCIÓN DE LA OFERTA:',
    input.descripcionOferta,
  ].join('\n');
}

function serializarCV(cv: OptimizarCVInput['curriculumOriginal']): unknown {
  return {
    datosPersonales: {
      nombreCompleto: cv.datosPersonales.nombreCompleto,
      email: cv.datosPersonales.email.valor(),
      telefono: cv.datosPersonales.telefono,
      ubicacion: cv.datosPersonales.ubicacion,
      linkedin: cv.datosPersonales.linkedin,
      github: cv.datosPersonales.github,
      portfolio: cv.datosPersonales.portfolio,
    },
    experiencias: cv.experiencias.map((e) => ({
      empresa: e.empresa,
      puesto: e.puesto,
      fechaInicio: e.fechaInicio.toISOString(),
      fechaFin: e.fechaFin?.toISOString() ?? null,
      logros: [...e.logros],
    })),
    educacion: cv.educacion.map((e) => ({
      institucion: e.institucion,
      titulo: e.titulo,
      fechaInicio: e.fechaInicio.toISOString(),
      fechaFin: e.fechaFin?.toISOString() ?? null,
    })),
    habilidades: cv.habilidades.map((h) => ({ nombre: h.nombre, nivel: h.nivel })),
    idiomas: cv.idiomas.map((i) => ({ nombre: i.nombre, nivel: i.nivel })),
    certificaciones: cv.certificaciones.map((c) => ({
      nombre: c.nombre,
      emisor: c.emisor,
      fecha: c.fecha.toISOString(),
    })),
  };
}
