import { join } from 'path';

export const IMAGENES_DIR_RELATIVO = join('public', 'imagenes');
export const IMAGENES_URL_PREFIX = '/imagenes';

export const IMAGEN_TAMANO_MAX_BYTES = 5 * 1024 * 1024;

export const IMAGEN_MIME_PERMITIDOS = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

export const IMAGEN_EXTENSION_POR_MIME: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};
