import { createHash } from 'node:crypto';
import { ContenidoCVCodec } from '../ai/ContenidoCVCodec.js';
import type { ContenidoCV } from '../../domain/value-objects/ContenidoCV.js';
import type { HashCalculator } from '../../application/ports/HashCalculator.js';

function jsonCanonico(valor: unknown): string {
  if (valor === null || typeof valor !== 'object') return JSON.stringify(valor);
  if (Array.isArray(valor)) return `[${valor.map(jsonCanonico).join(',')}]`;
  const claves = Object.keys(valor as Record<string, unknown>).sort();
  const pares = claves.map(
    (k) => `${JSON.stringify(k)}:${jsonCanonico((valor as Record<string, unknown>)[k])}`,
  );
  return `{${pares.join(',')}}`;
}

export class SHA256HashCalculator implements HashCalculator {
  hashearContenidoCV(contenido: ContenidoCV): string {
    const json = ContenidoCVCodec.toJSON(contenido);
    const canonico = jsonCanonico(json);
    return createHash('sha256').update(canonico).digest('hex');
  }
}
