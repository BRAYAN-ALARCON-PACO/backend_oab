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
import {
  ActualizarObservacionDto,
  CrearObservacionDto,
} from './dto/observacion.dto';
import { ObservacionService } from './observacion.service';

@Controller('observacion')
export class ObservacionController {
  constructor(private readonly observacionService: ObservacionService) {}

  @Post()
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  crear(
    @Body() dto: CrearObservacionDto,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.observacionService.crear(dto, usuario);
  }

  @Get()
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  listar(@Query('fecha', new FechaPipe()) fecha?: string) {
    if (fecha) {
      return this.observacionService.listarPorFecha(fecha);
    }
    return this.observacionService.listar();
  }

  @Get('estudiante/:idUsuarioEstudiante')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE, NombreRol.TUTOR)
  listarPorEstudiante(
    @Param('idUsuarioEstudiante', IdPipe) idUsuarioEstudiante: number,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.observacionService.listarPorEstudiante(
      idUsuarioEstudiante,
      usuario,
    );
  }

  @Get('docente/:idUsuarioDocente')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  listarPorDocente(
    @Param('idUsuarioDocente', IdPipe) idUsuarioDocente: number,
  ) {
    return this.observacionService.listarPorDocente(idUsuarioDocente);
  }

  @Get('materia/:idMateria')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  listarPorMateria(@Param('idMateria', IdPipe) idMateria: number) {
    return this.observacionService.listarPorMateria(idMateria);
  }

  @Get(':id')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE, NombreRol.TUTOR)
  obtener(
    @Param('id', IdPipe) id: number,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.observacionService.obtener(id, usuario);
  }

  @Patch(':id')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  actualizar(
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarObservacionDto,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.observacionService.actualizar(id, dto, usuario);
  }

  @Delete(':id')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  eliminar(
    @Param('id', IdPipe) id: number,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.observacionService.eliminar(id, usuario);
  }
}
