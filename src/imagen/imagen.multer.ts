import { BadRequestException } from '@nestjs/common';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { randomUUID } from 'crypto';
import {
  IMAGEN_EXTENSION_POR_MIME,
  IMAGEN_MIME_PERMITIDOS,
  IMAGEN_TAMANO_MAX_BYTES,
  IMAGENES_DIR_RELATIVO,
} from './imagen.constants';

function extensionSegura(mimetype: string, originalname: string): string {
  const porMime = IMAGEN_EXTENSION_POR_MIME[mimetype];
  if (porMime) {
    return porMime;
  }
  const ext = extname(originalname).toLowerCase();
  if (['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext)) {
    return ext === '.jpeg' ? '.jpg' : ext;
  }
  return '.bin';
}

export const evidenciaMulterOptions = {
  limits: { fileSize: IMAGEN_TAMANO_MAX_BYTES },
  storage: diskStorage({
    destination: join(process.cwd(), IMAGENES_DIR_RELATIVO),
    filename: (_req, file, cb) => {
      const ext = extensionSegura(file.mimetype, file.originalname);
      cb(null, `${randomUUID()}${ext}`);
    },
  }),
  fileFilter: (
    _req: Express.Request,
    file: Express.Multer.File,
    cb: (error: Error | null, acceptFile: boolean) => void,
  ) => {
    if (!IMAGEN_MIME_PERMITIDOS.has(file.mimetype)) {
      cb(
        new BadRequestException(
          'Solo se permiten imágenes JPEG, PNG, WebP o GIF',
        ),
        false,
      );
      return;
    }
    cb(null, true);
  },
};
