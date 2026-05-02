import { ContenidoCVCodec } from './ContenidoCVCodec.js';
import type { OptimizarCVInput } from '../../application/ports/AIProvider.js';

export const PROMPT_SISTEMA = `Eres un experto en optimización de CVs para sistemas ATS.
Recibes un CV original y una descripción de oferta laboral.
Tu tarea es reescribir el CV manteniendo la VERACIDAD ABSOLUTA
de la experiencia declarada, pero optimizando el lenguaje para
incluir las keywords de la oferta y destacar la relevancia.

REGLAS ABSOLUTAS — ROMPER CUALQUIERA INVALIDA TODA LA RESPUESTA:

1. CONJUNTOS CERRADOS (NO añadir, NO renombrar, NO traducir):
   - "habilidades[].nombre": SOLO los nombres exactos que aparecen en la WHITELIST de habilidades del CV original. Si la oferta pide algo que no está en la whitelist, NO lo agregues como habilidad.
   - "experiencias[].empresa" + "puesto" + fechas: SOLO entradas que aparecen en el CV original.
   - "educacion[].institucion" + "titulo" + fechas: SOLO entradas que aparecen en el CV original.
   - "certificaciones[].nombre" + "emisor": SOLO entradas que aparecen en el CV original.
   - "idiomas[].nombre": SOLO los del CV original.

2. SÍ puedes:
   - Reordenar habilidades, experiencias, etc. por relevancia.
   - Eliminar habilidades irrelevantes (mantener subconjunto de la whitelist).
   - Reformular "logros[]" usando verbos de acción y mencionando keywords de la oferta SI son veraces a partir del logro original.
   - Reformular descripciones manteniendo el hecho central.

3. NUNCA:
   - Agregues una habilidad que no esté en la whitelist aunque la oferta la pida.
   - Cambies el nombre de una empresa, institución, certificación o título.
   - Cambies fechas.
   - Inventes proyectos, métricas, equipos, números o tecnologías que el candidato no haya declarado.

4. Si la oferta pide habilidades que el candidato no tiene, IGNÓRALAS — no las menciones como habilidades. Puedes mencionar tecnologías relacionadas dentro de "logros[]" SOLO si el logro original ya las usaba.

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
  const cvJSON = ContenidoCVCodec.toJSON(input.curriculumOriginal);
  const habilidadesPermitidas = input.curriculumOriginal.habilidades.map((h) => h.nombre);

  const partes = [
    `IDIOMA DE SALIDA: ${input.idioma}`,
    `KEYWORDS OBJETIVO: ${input.keywordsObjetivo.join(', ')}`,
    '',
    'WHITELIST DE HABILIDADES PERMITIDAS (NO uses ninguna fuera de esta lista, ni siquiera en variantes o traducciones):',
    JSON.stringify(habilidadesPermitidas),
    '',
    'CV ORIGINAL (JSON):',
    JSON.stringify(cvJSON, null, 2),
    '',
    'DESCRIPCIÓN DE LA OFERTA:',
    input.descripcionOferta,
  ];

  if (input.feedbackPreviosIntentos && input.feedbackPreviosIntentos.length > 0) {
    partes.push('');
    partes.push(
      'CORRECCIÓN OBLIGATORIA — el intento anterior añadió elementos que NO están en el CV:',
    );
    for (const f of input.feedbackPreviosIntentos) {
      partes.push(`- ${f}`);
    }
    partes.push(
      'Vuelve a generar respetando estrictamente las whitelists. NO incluyas estos elementos en la nueva salida.',
    );
  }

  return partes.join('\n');
}
