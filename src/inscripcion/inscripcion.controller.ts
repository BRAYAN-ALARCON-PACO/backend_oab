import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { Roles } from '../common/decorators/roles.decorator';
import { NombreRol } from '../common/enums/nombre-rol.enum';
import { IdPipe } from '../common/pipes/id.pipe';
import {
  ActualizarInscripcionDto,
  CrearInscripcionDto,
} from './dto/inscripcion.dto';
import { InscripcionService } from './inscripcion.service';

@Controller('inscripcion')
@Roles(NombreRol.ADMINISTRADOR)
export class InscripcionController {
  constructor(private readonly inscripcionService: InscripcionService) {}

  @Post()
  crear(@Body() dto: CrearInscripcionDto) {
    return this.inscripcionService.crear(dto);
  }

  @Get()
  listar() {
    return this.inscripcionService.listar();
  }

  @Get('estudiante/:idUsuarioEstudiante')
  listarPorEstudiante(
    @Param('idUsuarioEstudiante', IdPipe) idUsuarioEstudiante: number,
  ) {
    return this.inscripcionService.listarPorEstudiante(idUsuarioEstudiante);
  }

  @Get('paralelo/:idGrado/:idParalelo')
  listarPorParalelo(
    @Param('idGrado', IdPipe) idGrado: number,
    @Param('idParalelo', IdPipe) idParalelo: number,
  ) {
    return this.inscripcionService.listarPorParalelo(idGrado, idParalelo);
  }

  @Get(':id')
  obtener(@Param('id', IdPipe) id: number) {
    return this.inscripcionService.obtener(id);
  }

  @Patch(':id')
  actualizar(
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarInscripcionDto,
  ) {
    return this.inscripcionService.actualizar(id, dto);
  }
}
