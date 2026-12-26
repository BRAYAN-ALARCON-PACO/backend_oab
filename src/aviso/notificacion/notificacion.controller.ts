import {
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Query,
  ParseIntPipe,
  ParseBoolPipe,
  ParseEnumPipe,
} from '@nestjs/common';
import { SkipThrottle, Throttle } from '@nestjs/throttler';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import type { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import { IdPipe } from '../../common/pipes/id.pipe';
import { TipoNotificacion } from './enums/tipo-notificacion.enum';
import { NotificacionService } from './notificacion.service';

@Controller('notificacion')
export class NotificacionController {
  constructor(private readonly notificacionService: NotificacionService) {}

  @Get('mias/contador')
  @Throttle({ default: { limit: 120, ttl: 60000 } })
  contadorMias(@CurrentUser() usuario: UsuarioAutenticado) {
    return this.notificacionService.contadorNoLeidas(usuario);
  }

  @Patch('mias/leer-todas')
  leerTodasMias(@CurrentUser() usuario: UsuarioAutenticado) {
    return this.notificacionService.leerTodas(usuario);
  }

  @Get('mias')
  @SkipThrottle()
  listarMias(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Query('tipo', new ParseEnumPipe(TipoNotificacion, { optional: true }))
    tipo?: TipoNotificacion,
    @Query('soloNoLeidas', new ParseBoolPipe({ optional: true }))
    soloNoLeidas?: boolean,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
    @Query('antesDeId', new ParseIntPipe({ optional: true }))
    antesDeId?: number,
  ) {
    return this.notificacionService.listarMias(usuario, {
      tipo,
      soloNoLeidas,
      limit,
      antesDeId,
    });
  }

  @Patch(':id/leida')
  marcarLeida(
    @Param('id', IdPipe) id: number,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.notificacionService.marcarLeida(id, usuario);
  }

  @Delete(':id')
  @Roles(NombreRol.ADMINISTRADOR)
  eliminar(@Param('id', IdPipe) id: number) {
    return this.notificacionService.eliminar(id);
  }
}
