import {
  Controller,
  ParseFilePipe,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Roles } from '../common/decorators/roles.decorator';
import { NombreRol } from '../common/enums/nombre-rol.enum';
import { evidenciaMulterOptions } from './imagen.multer';
import { ImagenService } from './imagen.service';

@Controller('imagen')
export class ImagenController {
  constructor(private readonly imagenService: ImagenService) {}

  @Post('evidencia')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.TUTOR)
  @UseInterceptors(FileInterceptor('archivo', evidenciaMulterOptions))
  subirEvidencia(
    @UploadedFile(
      new ParseFilePipe({
        fileIsRequired: true,
      }),
    )
    archivo: Express.Multer.File,
  ) {
    return this.imagenService.respuestaSubidaEvidencia(archivo);
  }

  @Post('anuncio')
  @Roles(NombreRol.ADMINISTRADOR)
  @UseInterceptors(FileInterceptor('archivo', evidenciaMulterOptions))
  subirAnuncio(
    @UploadedFile(
      new ParseFilePipe({
        fileIsRequired: true,
      }),
    )
    archivo: Express.Multer.File,
  ) {
    return this.imagenService.respuestaSubidaAnuncio(archivo);
  }
}
