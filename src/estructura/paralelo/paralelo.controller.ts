import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { IdPipe } from '../../common/pipes/id.pipe';
import { ActualizarParaleloDto, CrearParaleloDto } from './dto/paralelo.dto';
import { ParaleloService } from './paralelo.service';

@Controller('paralelo')
@Roles(NombreRol.ADMINISTRADOR)
export class ParaleloController {
  constructor(private readonly paraleloService: ParaleloService) {}

  @Post()
  crear(@Body() dto: CrearParaleloDto) {
    return this.paraleloService.crear(dto);
  }

  @Get()
  listar() {
    return this.paraleloService.listar();
  }

  @Get('grado/:idGrado')
  listarPorGrado(@Param('idGrado', IdPipe) idGrado: number) {
    return this.paraleloService.listarPorGrado(idGrado);
  }

  @Get('grado/:idGrado/:idParalelo')
  obtener(
    @Param('idGrado', IdPipe) idGrado: number,
    @Param('idParalelo', IdPipe) idParalelo: number,
  ) {
    return this.paraleloService.obtener(idGrado, idParalelo);
  }

  @Patch('grado/:idGrado/:idParalelo')
  actualizar(
    @Param('idGrado', IdPipe) idGrado: number,
    @Param('idParalelo', IdPipe) idParalelo: number,
    @Body() dto: ActualizarParaleloDto,
  ) {
    return this.paraleloService.actualizar(idGrado, idParalelo, dto);
  }

  @Delete('grado/:idGrado/:idParalelo')
  eliminar(
    @Param('idGrado', IdPipe) idGrado: number,
    @Param('idParalelo', IdPipe) idParalelo: number,
  ) {
    return this.paraleloService.eliminar(idGrado, idParalelo);
  }
}
