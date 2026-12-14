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
import { ComunicadoService } from './comunicado.service';
import {
  ActualizarComunicadoDto,
  CrearComunicadoDto,
} from './dto/comunicado.dto';

@Controller('comunicado')
export class ComunicadoController {
  constructor(private readonly comunicadoService: ComunicadoService) {}

  @Post()
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  crear(
    @Body() dto: CrearComunicadoDto,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.comunicadoService.crear(dto, usuario);
  }

  @Get()
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.TUTOR,
    NombreRol.ESTUDIANTE,
  )
  listar(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Query('fechaEvento', new FechaPipe()) fechaEvento?: string,
  ) {
    if (fechaEvento) {
      return this.comunicadoService.listarPorFechaEvento(fechaEvento, usuario);
    }
    return this.comunicadoService.listar(usuario);
  }

  @Get('paralelo/:idGrado/:idParalelo')
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.TUTOR,
    NombreRol.ESTUDIANTE,
  )
  listarPorParalelo(
    @Param('idGrado', IdPipe) idGrado: number,
    @Param('idParalelo', IdPipe) idParalelo: number,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.comunicadoService.listarPorParalelo(
      idGrado,
      idParalelo,
      usuario,
    );
  }

  @Get('materia/:idMateria')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  listarPorMateria(@Param('idMateria', IdPipe) idMateria: number) {
    return this.comunicadoService.listarPorMateria(idMateria);
  }

  @Get('docente/:idUsuarioDocente')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  listarPorDocente(
    @Param('idUsuarioDocente', IdPipe) idUsuarioDocente: number,
  ) {
    return this.comunicadoService.listarPorDocente(idUsuarioDocente);
  }

  @Get(':id')
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.TUTOR,
    NombreRol.ESTUDIANTE,
  )
  obtener(
    @Param('id', IdPipe) id: number,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.comunicadoService.obtener(id, usuario);
  }

  @Patch(':id')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  actualizar(
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarComunicadoDto,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.comunicadoService.actualizar(id, dto, usuario);
  }

  @Delete(':id')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  eliminar(
    @Param('id', IdPipe) id: number,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.comunicadoService.eliminar(id, usuario);
  }
}
