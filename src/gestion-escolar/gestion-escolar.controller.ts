import {
  BadRequestException,
  Body,
  Controller,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { Cargos } from '../common/decorators/cargos.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { CargoAdministrador } from '../common/enums/cargo-administrador.enum';
import { NombreRol } from '../common/enums/nombre-rol.enum';
import { GestionEscolarService } from './gestion-escolar.service';

@Controller('gestion-escolar')
@Roles(NombreRol.ADMINISTRADOR)
export class GestionEscolarController {
  constructor(private readonly gestionService: GestionEscolarService) {}

  @Post('trimestre/:idTrimestre/cerrar')
  @Cargos(CargoAdministrador.DIRECCION)
  cerrarTrimestre(
    @Param('idTrimestre', ParseIntPipe) idTrimestre: number,
    @Body() body: { forzar?: boolean; observacion?: string },
  ) {
    return this.gestionService.cerrarTrimestre(idTrimestre, body ?? {});
  }

  @Post('trimestre/:idTrimestre/reabrir')
  @Cargos(CargoAdministrador.DIRECCION)
  reabrirTrimestre(
    @Param('idTrimestre', ParseIntPipe) idTrimestre: number,
    @Body() body: { motivo: string },
  ) {
    return this.gestionService.reabrirTrimestre(idTrimestre, body.motivo);
  }

  @Post('cerrar-anual')
  @Cargos(CargoAdministrador.DIRECCION)
  cerrarAnual(
    @Query('dryRun') dryRun?: string,
    @Body()
    body?: { gestion: number; idGrado?: number; idParalelo?: number },
  ) {
    if (!body?.gestion) {
      throw new BadRequestException('La gestión es obligatoria');
    }
    return this.gestionService.cerrarAnual(
      body.gestion,
      dryRun !== 'false',
      body,
    );
  }
}
