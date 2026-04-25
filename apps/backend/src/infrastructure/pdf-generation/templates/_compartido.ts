export function escapar(texto: string): string {
  return texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function periodo(inicio: Date, fin: Date | null): string {
  const f = (d: Date) => `${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
  return `${f(inicio)} – ${fin ? f(fin) : 'actual'}`;
}

export function renderLogros(logros: readonly string[]): string {
  return logros.length > 0
    ? logros.map((l) => `<li>${escapar(l)}</li>`).join('')
    : '<li>Integra la lista de responsabilidades para esta posición.</li>';
}

export const cssReset = `
  * { box-sizing: border-box; }
  body, html { margin: 0; padding: 0; width: 210mm; height: 297mm; overflow: hidden; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .page { width: 100%; height: 100%; }
`;
