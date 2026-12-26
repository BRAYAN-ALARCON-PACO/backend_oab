import {
  Controller,
  Param,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Cargos } from '../common/decorators/cargos.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { CargoAdministrador } from '../common/enums/cargo-administrador.enum';
import { NombreRol } from '../common/enums/nombre-rol.enum';
import {
  ImportacionService,
  type TipoImportacion,
} from './importacion.service';

@Controller('admin/importacion')
@Roles(NombreRol.ADMINISTRADOR)
@Cargos(CargoAdministrador.DIRECCION, CargoAdministrador.SECRETARIA)
export class ImportacionController {
  constructor(private readonly importacionService: ImportacionService) {}

  @Post(':tipo')
  @UseInterceptors(FileInterceptor('archivo'))
  subir(
    @Param('tipo') tipo: TipoImportacion,
    @UploadedFile() archivo: Express.Multer.File,
    @Query('dryRun') dryRun?: string,
  ) {
    const contenido = archivo?.buffer?.toString('utf-8') ?? '';
    return this.importacionService.procesar(
      tipo,
      contenido,
      dryRun !== 'false',
    );
  }

  @Post('confirmar/:importacionId')
  confirmar(@Param('importacionId') importacionId: string) {
    return this.importacionService.confirmar(importacionId);
  }
}
