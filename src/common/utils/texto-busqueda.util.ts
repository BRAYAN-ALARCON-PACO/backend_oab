/** Minúsculas sin diacríticos para comparación insensible a acentos. */
export function normalizarTextoBusqueda(texto: string): string {
  return texto.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
}

/** Patrón seguro para ILIKE (%…%). */
export function patronILikeBusqueda(q: string): string {
  const base = normalizarTextoBusqueda(q);
  const esc = base.replace(/[%_\\]/g, (c) => `\\${c}`);
  return `%${esc}%`;
}
