import type { ExtractorPalabrasClave } from './contratos.js';

const STOPWORDS_ES = new Set([
  'el',
  'la',
  'los',
  'las',
  'un',
  'una',
  'unos',
  'unas',
  'de',
  'del',
  'a',
  'al',
  'y',
  'o',
  'u',
  'pero',
  'que',
  'con',
  'sin',
  'por',
  'para',
  'en',
  'es',
  'son',
  'ser',
  'estar',
  'su',
  'sus',
  'lo',
  'le',
  'les',
  'se',
  'me',
  'te',
  'nos',
  'mi',
  'mis',
  'tu',
  'tus',
  'como',
  'mas',
  'más',
  'no',
  'si',
  'sí',
  'ya',
  'muy',
  'tan',
  'este',
  'esta',
  'esto',
  'estos',
  'estas',
  'eso',
  'esa',
  'ese',
  'esos',
  'esas',
  'al',
  'cada',
  'desde',
  'hasta',
  'entre',
  'donde',
  'cuando',
  'qué',
  'cuál',
]);

const STOPWORDS_EN = new Set([
  'the',
  'a',
  'an',
  'and',
  'or',
  'but',
  'with',
  'without',
  'for',
  'to',
  'of',
  'in',
  'on',
  'at',
  'by',
  'is',
  'are',
  'was',
  'were',
  'be',
  'been',
  'being',
  'this',
  'that',
  'these',
  'those',
  'it',
  'its',
  'as',
  'from',
  'we',
  'you',
  'they',
  'i',
  'me',
  'us',
  'them',
  'my',
  'your',
  'our',
  'their',
  'will',
  'would',
  'can',
  'could',
  'should',
  'may',
  'might',
  'must',
  'have',
  'has',
  'had',
  'do',
  'does',
  'did',
  'not',
  'no',
  'so',
  'if',
  'then',
  'than',
  'when',
  'where',
  'who',
]);

const NGRAMAS_TECNICOS = [
  'machine learning',
  'deep learning',
  'react native',
  'node js',
  'next js',
  'data science',
  'big data',
  'data analytics',
  'data engineering',
  'web services',
  'web development',
  'mobile development',
  'cloud computing',
  'kubernetes engine',
  'continuous integration',
  'continuous delivery',
  'continuous deployment',
  'unit testing',
  'integration testing',
  'end to end',
  'event driven',
  'microservicios',
  'arquitectura hexagonal',
  'desarrollo backend',
  'desarrollo frontend',
  'inteligencia artificial',
  'aprendizaje automático',
  'bases de datos',
];

const TOKEN_REGEX = /[a-záéíóúñü0-9+#.]+/giu;
const MIN_LONGITUD = 3;

function esStopword(palabra: string): boolean {
  return STOPWORDS_ES.has(palabra) || STOPWORDS_EN.has(palabra);
}

function tokenizar(texto: string): string[] {
  const matches = texto.toLowerCase().match(TOKEN_REGEX);
  return matches ?? [];
}

function detectarNgramas(textoNormalizado: string): string[] {
  const encontrados: string[] = [];
  for (const ngrama of NGRAMAS_TECNICOS) {
    if (textoNormalizado.includes(ngrama)) {
      encontrados.push(ngrama);
    }
  }
  return encontrados;
}

function ordenarPorFrecuencia(palabras: string[]): string[] {
  const conteo = new Map<string, number>();
  for (const p of palabras) {
    conteo.set(p, (conteo.get(p) ?? 0) + 1);
  }
  return [...conteo.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([palabra]) => palabra);
}

export class ExtractorKeywords implements ExtractorPalabrasClave {
  extraerDe(texto: string): string[] {
    if (!texto) return [];
    const normalizado = texto.toLowerCase();
    const tokens = tokenizar(normalizado).filter((t) => t.length >= MIN_LONGITUD && !esStopword(t));
    const ngramas = detectarNgramas(normalizado);
    const unicas = ordenarPorFrecuencia([...tokens, ...ngramas]);
    return unicas;
  }
}
