/** Escala cualitativa sobre nota trimestral (suma categorías, máx. ~100). */
export function cualitativoDesdeNota(nota: number | null): string | null {
  if (nota == null || Number.isNaN(nota)) {
    return null;
  }
  if (nota < 51) return 'ED';
  if (nota < 71) return 'DA';
  if (nota < 86) return 'DO';
  return 'DP';
}

export function estadoAnualDesdeNota(
  nota: number | null,
): 'PROMOVIDO' | 'REPROBADO' | null {
  if (nota == null) return null;
  return nota >= 51 ? 'PROMOVIDO' : 'REPROBADO';
}
