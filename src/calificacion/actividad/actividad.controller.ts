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
import { ActualizarActividadDto, CrearActividadDto } from './dto/actividad.dto';
import { ActividadService } from './actividad.service';

@Controller('actividad')
@Roles(NombreRol.ADMINISTRADOR)
export class ActividadController {
  constructor(private readonly actividadService: ActividadService) {}

  @Post()
  crear(@Body() dto: CrearActividadDto) {
    return this.actividadService.crear(dto);
  }

  @Get()
  listar() {
    return this.actividadService.listar();
  }

  @Get('docente/:idUsuarioDocente')
  listarPorDocente(
    @Param('idUsuarioDocente', IdPipe) idUsuarioDocente: number,
  ) {
    return this.actividadService.listarPorDocente(idUsuarioDocente);
  }

  @Get('paralelo/:idGrado/:idParalelo')
  listarPorParalelo(
    @Param('idGrado', IdPipe) idGrado: number,
    @Param('idParalelo', IdPipe) idParalelo: number,
  ) {
    return this.actividadService.listarPorParalelo(idGrado, idParalelo);
  }

  @Get('materia/:idMateria')
  listarPorMateria(@Param('idMateria', IdPipe) idMateria: number) {
    return this.actividadService.listarPorMateria(idMateria);
  }

  @Get('trimestre/:idTrimestre')
  listarPorTrimestre(@Param('idTrimestre', IdPipe) idTrimestre: number) {
    return this.actividadService.listarPorTrimestre(idTrimestre);
  }

  @Get('categoria/:idCategoria')
  listarPorCategoria(@Param('idCategoria', IdPipe) idCategoria: number) {
    return this.actividadService.listarPorCategoria(idCategoria);
  }

  @Get(':id')
  obtener(@Param('id', IdPipe) id: number) {
    return this.actividadService.obtener(id);
  }

  @Patch(':id')
  actualizar(
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarActividadDto,
  ) {
    return this.actividadService.actualizar(id, dto);
  }

  @Delete(':id')
  eliminar(@Param('id', IdPipe) id: number) {
    return this.actividadService.eliminar(id);
  }
}
