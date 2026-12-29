const ACENTOS_ORIGEN = 'áéíóúüñ';
const ACENTOS_DESTINO = 'aeiouun';

/** Minúsculas sin diacríticos para comparación insensible a acentos. */
export function normalizarTextoBusqueda(texto: string): string {
  return texto.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
}

/** Patrón seguro para ILIKE (%…%) a partir del término completo (legado). */
export function patronILikeBusqueda(q: string): string {
  return patronILikeToken(
    normalizarTextoBusqueda(q.replace(/[,.\-;:!?'"()]+/g, ' ')),
  );
}

/** Tokens normalizados sin puntuación; máximo `max` (default 4). */
export function tokensBusqueda(q: string, max = 4): string[] {
  const sinPuntuacion = q.trim().replace(/[,.\-;:!?'"()]+/g, ' ');
  const partes = sinPuntuacion.split(/\s+/).filter(Boolean);
  const tokens: string[] = [];
  for (const parte of partes) {
    const token = normalizarTextoBusqueda(parte);
    if (token) tokens.push(token);
    if (tokens.length >= max) break;
  }
  return tokens;
}

/** Patrón ILIKE para un token ya normalizado. */
export function patronILikeToken(token: string): string {
  const esc = token.replace(/[%_\\]/g, (c) => `\\${c}`);
  return `%${esc}%`;
}

/** Expresión SQL `translate(lower(col), …)` sin extensiones de Postgres. */
export function sqlSinAcentos(columnaSql: string): string {
  return `translate(lower(${columnaSql}), '${ACENTOS_ORIGEN}', '${ACENTOS_DESTINO}')`;
}

/** OR de campos de usuario con ILIKE insensible a acentos; `placeholder` ej. `$1`. */
export function condicionTokenUsuario(
  alias: string,
  placeholder: string,
): string {
  const columnas = [
    `${alias}.nombre`,
    `${alias}.paterno`,
    `COALESCE(${alias}.materno, '')`,
    `${alias}.username`,
    `${alias}.ci`,
  ];
  const partes = columnas.map(
    (col) => `${sqlSinAcentos(col)} LIKE ${placeholder} ESCAPE '\\'`,
  );
  return `(${partes.join(' OR ')})`;
}

/** OR de nombre/paterno/materno para estudiantes. */
export function condicionTokenNombresPersona(
  alias: string,
  placeholder: string,
): string {
  const columnas = [
    `${alias}.nombre`,
    `${alias}.paterno`,
    `COALESCE(${alias}.materno, '')`,
  ];
  const partes = columnas.map(
    (col) => `${sqlSinAcentos(col)} LIKE ${placeholder} ESCAPE '\\'`,
  );
  return `(${partes.join(' OR ')})`;
}
