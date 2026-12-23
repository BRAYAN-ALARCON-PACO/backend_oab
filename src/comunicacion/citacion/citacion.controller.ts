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
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import type { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import { FechaPipe } from '../../common/pipes/fecha.pipe';
import { IdPipe } from '../../common/pipes/id.pipe';
import { ActualizarCitacionDto, CrearCitacionDto } from './dto/citacion.dto';
import { CitacionService } from './citacion.service';

@Controller('citacion')
export class CitacionController {
  constructor(private readonly citacionService: CitacionService) {}

  @Post()
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  crear(
    @Body() dto: CrearCitacionDto,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.citacionService.crear(dto, usuario);
  }

  @Get()
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  listar(@Query('fechaCita', new FechaPipe()) fechaCita?: string) {
    if (fechaCita) {
      return this.citacionService.listarPorFechaCita(fechaCita);
    }
    return this.citacionService.listar();
  }

  @Get('inscripcion/:idInscripcion')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE, NombreRol.TUTOR)
  listarPorInscripcion(
    @Param('idInscripcion', IdPipe) idInscripcion: number,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.citacionService.listarPorInscripcion(idInscripcion, usuario);
  }

  @Get('estudiante/:idUsuarioEstudiante')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE, NombreRol.TUTOR)
  listarPorEstudiante(
    @Param('idUsuarioEstudiante', IdPipe) idUsuarioEstudiante: number,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.citacionService.listarPorEstudiante(
      idUsuarioEstudiante,
      usuario,
    );
  }

  @Get('docente/:idUsuarioDocente')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  listarPorDocente(
    @Param('idUsuarioDocente', IdPipe) idUsuarioDocente: number,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.citacionService.listarPorDocente(idUsuarioDocente, usuario);
  }

  @Get(':id')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE, NombreRol.TUTOR)
  obtener(
    @Param('id', IdPipe) id: number,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.citacionService.obtener(id, usuario);
  }

  @Patch(':id')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  actualizar(
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarCitacionDto,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.citacionService.actualizar(id, dto, usuario);
  }

  @Delete(':id')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  eliminar(
    @Param('id', IdPipe) id: number,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.citacionService.eliminar(id, usuario);
  }
}
