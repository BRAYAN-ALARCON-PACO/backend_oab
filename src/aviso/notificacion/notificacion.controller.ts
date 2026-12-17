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
  ActualizarNotificacionDto,
  CrearNotificacionDto,
} from './dto/notificacion.dto';
import { TipoNotificacion } from './enums/tipo-notificacion.enum';
import { NotificacionService } from './notificacion.service';

@Controller('notificacion')
export class NotificacionController {
  constructor(private readonly notificacionService: NotificacionService) {}

  @Post()
  @Roles(NombreRol.ADMINISTRADOR)
  crear(@Body() dto: CrearNotificacionDto) {
    return this.notificacionService.crear(dto);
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
    @Query('fecha', new FechaPipe()) fecha?: string,
    @Query('tipo') tipo?: TipoNotificacion,
  ) {
    if (fecha) {
      return this.notificacionService.listarPorFecha(fecha, usuario);
    }
    if (tipo) {
      return this.notificacionService.listarPorTipo(tipo, usuario);
    }
    return this.notificacionService.listar(usuario);
  }

  @Get('mias')
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.TUTOR,
    NombreRol.ESTUDIANTE,
  )
  listarMias(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Query('tipo') tipo?: TipoNotificacion,
  ) {
    return this.notificacionService.listarMias(usuario, tipo);
  }

  @Get('usuario/:idUsuario')
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.TUTOR,
    NombreRol.ESTUDIANTE,
  )
  listarPorUsuario(
    @Param('idUsuario', IdPipe) idUsuario: number,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.notificacionService.listarPorUsuario(idUsuario, usuario);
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
    return this.notificacionService.obtener(id, usuario);
  }

  @Patch(':id')
  @Roles(NombreRol.ADMINISTRADOR)
  actualizar(
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarNotificacionDto,
  ) {
    return this.notificacionService.actualizar(id, dto);
  }

  @Delete(':id')
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.TUTOR,
    NombreRol.ESTUDIANTE,
  )
  eliminar(
    @Param('id', IdPipe) id: number,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.notificacionService.eliminar(id, usuario);
  }
}
