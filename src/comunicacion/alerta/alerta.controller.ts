import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import type { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { FechaPipe } from '../../common/pipes/fecha.pipe';
import { IdPipe } from '../../common/pipes/id.pipe';
import { ActualizarAlertaDto, CrearAlertaDto } from './dto/alerta.dto';
import { AlertaGeneracionAutomaticaService } from './alerta-generacion-automatica.service';
import { AlertaService } from './alerta.service';

@Controller('alerta')
export class AlertaController {
  constructor(
    private readonly alertaService: AlertaService,
    private readonly generacionAutomatica: AlertaGeneracionAutomaticaService,
  ) {}

  @Post('generar')
  @Roles(NombreRol.ADMINISTRADOR)
  generarAutomaticas() {
    return this.generacionAutomatica.generar();
  }

  @Post()
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  crear(@Body() dto: CrearAlertaDto) {
    return this.alertaService.crear(dto);
  }

  @Get()
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  listar(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Query('fecha', new FechaPipe()) fecha?: string,
    @Query('nivel', new ParseIntPipe({ optional: true })) nivel?: number,
  ) {
    if (fecha) {
      return this.alertaService.listarPorFecha(fecha);
    }
    if (nivel !== undefined) {
      return this.alertaService.listarPorNivel(nivel);
    }
    return this.alertaService.listar(usuario);
  }

  @Get('inscripcion/:idInscripcion')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE, NombreRol.TUTOR)
  listarPorInscripcion(
    @Param('idInscripcion', IdPipe) idInscripcion: number,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.alertaService.listarPorInscripcion(idInscripcion, usuario);
  }

  @Get('estudiante/:idUsuarioEstudiante')
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.TUTOR,
    NombreRol.ESTUDIANTE,
  )
  listarPorEstudiante(
    @Param('idUsuarioEstudiante', IdPipe) idUsuarioEstudiante: number,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.alertaService.listarPorEstudiante(idUsuarioEstudiante, usuario);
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
    return this.alertaService.obtener(id, usuario);
  }

  @Patch(':id')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  actualizar(
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarAlertaDto,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.alertaService.actualizar(id, dto, usuario);
  }

  @Delete(':id')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  eliminar(@Param('id', IdPipe) id: number) {
    return this.alertaService.eliminar(id);
  }
}
