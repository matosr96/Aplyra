import { ContenidoCVCodec } from './ContenidoCVCodec.js';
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
    JSON.stringify(ContenidoCVCodec.toJSON(input.curriculumOriginal), null, 2),
    '',
    'DESCRIPCIÓN DE LA OFERTA:',
    input.descripcionOferta,
  ].join('\n');
}
