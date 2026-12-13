import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { FechaPipe } from '../../common/pipes/fecha.pipe';
import { IdPipe } from '../../common/pipes/id.pipe';
import { ActualizarAsistenciaDto, CrearAsistenciaDto } from './dto/asistencia.dto';
import { AsistenciaService } from './asistencia.service';

@Controller('asistencia')
export class AsistenciaController {
  constructor(private readonly asistenciaService: AsistenciaService) {}

  @Post()
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  crear(@Body() dto: CrearAsistenciaDto) {
    return this.asistenciaService.crear(dto);
  }

  @Get()
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  listar(@Query('fecha', new FechaPipe()) fecha?: string) {
    if (fecha) {
      return this.asistenciaService.listarPorFecha(fecha);
    }
    return this.asistenciaService.listar();
  }

  @Get('estudiante/:idUsuarioEstudiante')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE, NombreRol.TUTOR)
  listarPorEstudiante(
    @Param('idUsuarioEstudiante', IdPipe) idUsuarioEstudiante: number,
  ) {
    return this.asistenciaService.listarPorEstudiante(idUsuarioEstudiante);
  }

  @Get(':id')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE, NombreRol.TUTOR)
  obtener(@Param('id', IdPipe) id: number) {
    return this.asistenciaService.obtener(id);
  }

  @Patch(':id')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  actualizar(
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarAsistenciaDto,
  ) {
    return this.asistenciaService.actualizar(id, dto);
  }

  @Delete(':id')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  eliminar(@Param('id', IdPipe) id: number) {
    return this.asistenciaService.eliminar(id);
  }
}