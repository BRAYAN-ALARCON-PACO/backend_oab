import { Injectable, OnModuleInit } from '@nestjs/common';
import { mkdir } from 'fs/promises';
import { join } from 'path';
import {
  IMAGENES_DIR_RELATIVO,
  IMAGENES_URL_PREFIX,
} from './imagen.constants';

@Injectable()
export class ImagenService implements OnModuleInit {
  async onModuleInit(): Promise<void> {
    await mkdir(join(process.cwd(), IMAGENES_DIR_RELATIVO), {
      recursive: true,
    });
  }

  respuestaSubida(file: Express.Multer.File) {
    return {
      nombreArchivo: file.filename,
      mimeType: file.mimetype,
      tamanoBytes: file.size,
      ruta: `${IMAGENES_URL_PREFIX}/${file.filename}`,
    };
  }

  respuestaSubidaEvidencia(file: Express.Multer.File) {
    const { ruta, ...meta } = this.respuestaSubida(file);
    return {
      urlEvidencia: ruta,
      ...meta,
    };
  }

  respuestaSubidaAnuncio(file: Express.Multer.File) {
    const { ruta, ...meta } = this.respuestaSubida(file);
    return {
      urlImagen: ruta,
      ...meta,
    };
  }
}