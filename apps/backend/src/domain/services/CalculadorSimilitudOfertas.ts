function normalizar(palabras: readonly string[]): Set<string> {
  return new Set(palabras.map((p) => p.toLowerCase().trim()).filter((p) => p.length > 0));
}

export const CalculadorSimilitudOfertas = {
  jaccard(a: readonly string[], b: readonly string[]): number {
    const setA = normalizar(a);
    const setB = normalizar(b);
    if (setA.size === 0 && setB.size === 0) return 1;
    if (setA.size === 0 || setB.size === 0) return 0;
    let interseccion = 0;
    for (const k of setA) if (setB.has(k)) interseccion += 1;
    const union = setA.size + setB.size - interseccion;
    return union === 0 ? 0 : interseccion / union;
  },

  esSimilar(a: readonly string[], b: readonly string[], umbral = 0.6): boolean {
    return this.jaccard(a, b) >= umbral;
  },
};
