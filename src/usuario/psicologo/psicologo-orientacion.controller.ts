import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ParseIntPipe } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import type { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import { AdminOrientacionService } from '../../admin/admin-orientacion.service';
import { CrearCitacionDto } from '../../comunicacion/citacion/dto/citacion.dto';

@Controller('psicologo/orientacion')
@Roles(NombreRol.PSICOLOGO)
export class PsicologoOrientacionController {
  constructor(
    private readonly orientacionService: AdminOrientacionService,
  ) {}

  @Get('panel-sexto')
  panelSexto(
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
  ) {
    return this.orientacionService.panelSextoSecundaria(gestion);
  }

  @Get('citaciones')
  citaciones(
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
  ) {
    return this.orientacionService.listarCitacionesSexto(gestion);
  }

  @Post('citaciones')
  crearCitacion(
    @Body() dto: CrearCitacionDto,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.orientacionService.crearCitacionSexto(dto, usuario);
  }
}