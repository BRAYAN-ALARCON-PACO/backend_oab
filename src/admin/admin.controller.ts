import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Cargos } from '../common/decorators/cargos.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { CargoAdministrador } from '../common/enums/cargo-administrador.enum';
import { NombreRol } from '../common/enums/nombre-rol.enum';
import type { UsuarioAutenticado } from '../common/interfaces/usuario-autenticado.interface';
import { ParseIntPipe } from '@nestjs/common';
import { FechaPipe } from '../common/pipes/fecha.pipe';
import {
  ActualizarAsistenciaDto,
  CrearAsistenciaDto,
} from '../comunicacion/asistencia/dto/asistencia.dto';
import { AsistenciaService } from '../comunicacion/asistencia/asistencia.service';
import { CrearPermisoDto } from '../comunicacion/permiso/dto/permiso.dto';
import { PermisoService } from '../comunicacion/permiso/permiso.service';
import { AlcanceNivelAdminService } from './alcance-nivel-admin.service';
import { AdminAsistenciaService } from './admin-asistencia.service';
import { AdminContextService } from './admin-context.service';
import { AdminInicioService } from './admin-inicio.service';
import { AdminReportesService } from './admin-reportes.service';
import { IdPipe } from '../common/pipes/id.pipe';
@Controller('admin')
@Roles(NombreRol.ADMINISTRADOR)
export class AdminController {
  constructor(
    private readonly alcanceNivel: AlcanceNivelAdminService,
    private readonly contextoService: AdminContextService,
    private readonly inicioService: AdminInicioService,
    private readonly reportesService: AdminReportesService,
    private readonly asistenciaAdminService: AdminAsistenciaService,
    private readonly asistenciaService: AsistenciaService,
    private readonly permisoService: PermisoService,
  ) {}

  @Get('mi-contexto')
  miContexto(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
  ) {
    return this.contextoService.miContexto(usuario.idUsuario, gestion);
  }

  @Get('mi-inicio')
  miInicio(@CurrentUser() usuario: UsuarioAutenticado) {
    return this.inicioService.miInicio(usuario);
  }

  @Get('asistencia/paralelo/:idGrado/:idParalelo')
  @Cargos(CargoAdministrador.DIRECCION, CargoAdministrador.SECRETARIA)
  async asistenciaParalelo(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('idGrado', IdPipe) idGrado: number,
    @Param('idParalelo', IdPipe) idParalelo: number,
    @Query('fecha', FechaPipe) fecha: string,
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
  ) {
    await this.alcanceNivel.assertParalelo(
      usuario.idUsuario,
      idGrado,
      idParalelo,
    );
    return this.asistenciaAdminService.asistenciaParaleloIngreso(
      idGrado,
      idParalelo,
      fecha,
      gestion,
    );
  }

  @Post('asistencia')
  @Cargos(CargoAdministrador.DIRECCION, CargoAdministrador.SECRETARIA)
  crearAsistencia(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Body() dto: CrearAsistenciaDto,
  ) {
    return this.asistenciaService.crear(dto, usuario);
  }

  @Patch('asistencia/:id')
  @Cargos(CargoAdministrador.DIRECCION, CargoAdministrador.SECRETARIA)
  actualizarAsistencia(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarAsistenciaDto,
  ) {
    return this.asistenciaService.actualizar(id, dto, usuario);
  }

  @Get('permisos')
  @Cargos(CargoAdministrador.DIRECCION, CargoAdministrador.SECRETARIA)
  async permisosParalelo(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Query('idGrado', new ParseIntPipe({ optional: true })) idGrado?: number,
    @Query('idParalelo', new ParseIntPipe({ optional: true }))
    idParalelo?: number,
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
    @Query('alcance') alcance?: 'todos' | 'vigentes',
  ) {
    if (idGrado == null || idParalelo == null) {
      return this.permisoService.listar();
    }
    await this.alcanceNivel.assertParalelo(
      usuario.idUsuario,
      idGrado,
      idParalelo,
    );
    return this.asistenciaAdminService.permisosParalelo(
      idGrado,
      idParalelo,
      gestion,
      { alcance },
    );
  }

  @Post('permisos')
  @Cargos(CargoAdministrador.DIRECCION, CargoAdministrador.SECRETARIA)
  crearPermiso(
    @Body() dto: CrearPermisoDto,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.permisoService.crear(dto, usuario);
  }

  @Get('reportes/riesgo')
  @Cargos(CargoAdministrador.DIRECCION, CargoAdministrador.SECRETARIA)
  reporteRiesgo(
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
  ) {
    return this.reportesService.riesgo(gestion);
  }

  @Get('reportes/asistencia')
  @Cargos(CargoAdministrador.DIRECCION, CargoAdministrador.SECRETARIA)
  reporteAsistencia(
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
  ) {
    return this.reportesService.asistenciaResumen(gestion);
  }

  @Get('reportes/indicadores')
  @Cargos(CargoAdministrador.DIRECCION)
  indicadores(
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
  ) {
    return this.reportesService.indicadoresProyecto(gestion);
  }

  @Get('reportes/rendimiento-serie')
  @Cargos(CargoAdministrador.DIRECCION, CargoAdministrador.SECRETARIA)
  async rendimientoSerie(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Query('idGrado', ParseIntPipe) idGrado: number,
    @Query('idParalelo', ParseIntPipe) idParalelo: number,
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
  ) {
    await this.alcanceNivel.assertParalelo(
      usuario.idUsuario,
      idGrado,
      idParalelo,
    );
    return this.reportesService.rendimientoSerie(idGrado, idParalelo, gestion);
  }

  @Get('reportes/rendimiento/:idGrado/:idParalelo/:idTrimestre')
  @Cargos(CargoAdministrador.DIRECCION, CargoAdministrador.SECRETARIA)
  async rendimiento(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('idGrado', ParseIntPipe) idGrado: number,
    @Param('idParalelo', ParseIntPipe) idParalelo: number,
    @Param('idTrimestre', ParseIntPipe) idTrimestre: number,
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
  ) {
    await this.alcanceNivel.assertParalelo(
      usuario.idUsuario,
      idGrado,
      idParalelo,
    );
    return this.reportesService.rendimientoCurso(
      idGrado,
      idParalelo,
      idTrimestre,
      gestion,
    );
  }
}
