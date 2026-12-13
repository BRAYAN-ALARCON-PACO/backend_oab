/** Prefijo global de rutas HTTP (sin barras al inicio/fin). */
export const API_GLOBAL_PREFIX = 'api/v1';

/** Ruta absoluta con prefijo, p. ej. `/api/v1/auth/login`. */
export function rutaConPrefijoGlobal(segmento: string): string {
  const segmentoNormalizado = segmento.startsWith('/')
    ? segmento
    : `/${segmento}`;
  return `/${API_GLOBAL_PREFIX}${segmentoNormalizado}`;
}

/** Quita el prefijo global de un path HTTP para comparar con rutas de controller. */
export function pathHttpSinPrefijoApi(pathConQuery: string): string {
  const limpio =
    pathConQuery.split('?')[0].replace(/\/+$/, '') || '/';
  const prefijo = `/${API_GLOBAL_PREFIX}`;
  if (limpio === prefijo) {
    return '/';
  }
  if (limpio.startsWith(`${prefijo}/`)) {
    return limpio.slice(prefijo.length) || '/';
  }
  return limpio;
}