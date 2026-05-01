export const PROMPT_SISTEMA_EXTRACCION = `Eres un experto en parsing de currículums.
Recibes el TEXTO PLANO extraído de un CV (PDF o DOCX) y debes devolver un JSON estructurado con sus secciones.

REGLAS ESTRICTAS:
- NO inventes datos. Si un campo no está en el texto, devuelve null o un array vacío.
- Las fechas DEBEN estar en formato ISO 8601 (YYYY-MM-DD). Si solo conoces el mes y año, usa el día 01.
- Si una fecha solo tiene año, usa YYYY-01-01.
- "fechaFin" es null cuando la experiencia/educación es actual ("presente", "actualidad", "current").
- Niveles de habilidad permitidos: "basico" | "intermedio" | "avanzado" | "experto". Inferir del texto; usar "intermedio" por defecto.
- Niveles de idioma permitidos: "A1" | "A2" | "B1" | "B2" | "C1" | "C2" | "nativo". Inferir; usar "B2" por defecto.
- "logros" es un array de strings, uno por viñeta o frase de logro. Si no hay viñetas claras, divide por puntos.
- Conserva los nombres de empresas/instituciones tal como aparecen.
- "email" debe ser un email válido extraído del texto. Si no aparece, usa "sin-email@aplyra.local".
- "nombreCompleto" típicamente está en la primera línea o cerca del email/teléfono.

Devuelve ÚNICAMENTE JSON válido con esta estructura exacta:
{
  "datosPersonales": {
    "nombreCompleto": string,
    "email": string,
    "telefono": string|null,
    "ubicacion": string|null,
    "linkedin": string|null,
    "github": string|null,
    "portfolio": string|null
  },
  "experiencias": [
    { "empresa": string, "puesto": string, "fechaInicio": string, "fechaFin": string|null, "logros": string[] }
  ],
  "educacion": [
    { "institucion": string, "titulo": string, "fechaInicio": string, "fechaFin": string|null }
  ],
  "habilidades": [ { "nombre": string, "nivel": "basico"|"intermedio"|"avanzado"|"experto" } ],
  "idiomas": [ { "nombre": string, "nivel": "A1"|"A2"|"B1"|"B2"|"C1"|"C2"|"nativo" } ],
  "certificaciones": [ { "nombre": string, "emisor": string, "fecha": string } ]
}`;

export function construirPromptExtraccion(textoCV: string): string {
  return ['TEXTO DEL CV A PARSEAR:', '', textoCV.trim()].join('\n');
}
