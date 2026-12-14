import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { IdPipe } from '../../common/pipes/id.pipe';
import { ClaveAsesoraDto, CrearAsesoraDto } from './dto/asesora.dto';
import { AsesoraService } from './asesora.service';

@Controller('asesora')
@Roles(NombreRol.ADMINISTRADOR)
export class AsesoraController {
  constructor(private readonly asesoraService: AsesoraService) {}

  @Post()
  crear(@Body() dto: CrearAsesoraDto) {
    return this.asesoraService.crear(dto);
  }

  @Get()
  listar() {
    return this.asesoraService.listar();
  }

  @Get('registro')
  obtener(@Query() clave: ClaveAsesoraDto) {
    return this.asesoraService.obtenerPorClave(clave);
  }

  @Get('docente/:idUsuarioDocente')
  listarPorDocente(
    @Param('idUsuarioDocente', IdPipe) idUsuarioDocente: number,
  ) {
    return this.asesoraService.listarPorDocente(idUsuarioDocente);
  }

  @Get('paralelo/:idGrado/:idParalelo')
  listarPorParalelo(
    @Param('idGrado', IdPipe) idGrado: number,
    @Param('idParalelo', IdPipe) idParalelo: number,
  ) {
    return this.asesoraService.listarPorParalelo(idGrado, idParalelo);
  }

  @Delete('registro')
  eliminar(@Query() clave: ClaveAsesoraDto) {
    return this.asesoraService.eliminar(clave);
  }
}
