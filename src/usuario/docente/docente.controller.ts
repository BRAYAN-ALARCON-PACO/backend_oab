import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Header,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ActualizarActividadDto,
  CrearActividadDto,
} from '../../calificacion/actividad/dto/actividad.dto';
import {
  ActualizarEvaluacionDto,
  CrearEvaluacionDto,
  CrearEvaluacionLoteDto,
} from '../../calificacion/evaluacion/dto/evaluacion.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import type { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import { FechaPipe } from '../../common/pipes/fecha.pipe';
import { IdPipe } from '../../common/pipes/id.pipe';
import { DocenteAsesoriaService } from './docente-asesoria.service';
import { DocenteCalificacionService } from './docente-calificacion.service';
import { DocentePanelService } from './docente-panel.service';
import { DocenteService } from './docente.service';
import { ActualizarDocenteDto, CrearDocenteDto } from './dto/docente.dto';

@Controller('docente')
export class DocenteController {
  constructor(
    private readonly docenteService: DocenteService,
    private readonly panelService: DocentePanelService,
    private readonly calificacionService: DocenteCalificacionService,
    private readonly asesoriaService: DocenteAsesoriaService,
  ) {}

  @Post()
  @Roles(NombreRol.ADMINISTRADOR)
  crear(@Body() dto: CrearDocenteDto) {
    return this.docenteService.crear(dto);
  }

  // TODO(docente-alcance): listado de estudiantes/tutores por DICTA e INSCRIPCION, no listar todo el plantel.
  @Get()
  @Roles(NombreRol.ADMINISTRADOR)
  listar() {
    return this.docenteService.listar();
  }

  @Get('mi-contexto')
  @Roles(NombreRol.DOCENTE)
  @Header('Cache-Control', 'no-store')
  miContexto(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
  ) {
    return this.panelService.miContexto(usuario.idUsuario, gestion);
  }

  @Get('mi-horario')
  @Roles(NombreRol.DOCENTE)
  @Header('Cache-Control', 'no-store')
  miHorario(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
  ) {
    return this.panelService.miHorario(usuario.idUsuario, gestion);
  }

  @Get('mi-inicio')
  @Roles(NombreRol.DOCENTE)
  @Header('Cache-Control', 'no-store')
  miInicio(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
  ) {
    return this.panelService.miInicio(usuario.idUsuario, gestion);
  }

  @Get('estudiantes/buscar')
  @Roles(NombreRol.DOCENTE)
  @Header('Cache-Control', 'no-store')
  buscarEstudiantes(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Query('q') q?: string,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
  ) {
    const termino = (q ?? '').trim();
    if (termino.length < 2) {
      throw new BadRequestException('q debe tener al menos 2 caracteres');
    }
    const limite = Math.min(10, Math.max(1, limit ?? 8));
    return this.panelService.buscarEstudiantes(
      usuario.idUsuario,
      termino,
      limite,
    );
  }

  @Get('cursos/:idGrado/:idParalelo/estudiantes')
  @Roles(NombreRol.DOCENTE)
  estudiantesCurso(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('idGrado', IdPipe) idGrado: number,
    @Param('idParalelo', IdPipe) idParalelo: number,
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
  ) {
    return this.panelService.estudiantesPorCurso(
      usuario.idUsuario,
      idGrado,
      idParalelo,
      gestion,
    );
  }

  @Get('cursos/:idGrado/:idParalelo/asistencia')
  @Roles(NombreRol.DOCENTE)
  asistenciaParalelo(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('idGrado', IdPipe) idGrado: number,
    @Param('idParalelo', IdPipe) idParalelo: number,
    @Query('fecha', FechaPipe) fecha: string,
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
  ) {
    return this.panelService.asistenciaParaleloPorFecha(
      usuario.idUsuario,
      idGrado,
      idParalelo,
      fecha,
      gestion,
    );
  }

  @Get(
    'cursos/:idGrado/:idParalelo/materias/:idMateria/trimestres/:idTrimestre/libreta',
  )
  @Roles(NombreRol.DOCENTE)
  libretaTrimestre(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('idGrado', IdPipe) idGrado: number,
    @Param('idParalelo', IdPipe) idParalelo: number,
    @Param('idMateria', IdPipe) idMateria: number,
    @Param('idTrimestre', IdPipe) idTrimestre: number,
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
  ) {
    const g = gestion ?? new Date().getFullYear();
    return this.calificacionService.libretaTrimestreMateria(
      usuario.idUsuario,
      g,
      idGrado,
      idParalelo,
      idMateria,
      idTrimestre,
    );
  }

  @Get('cursos/:idGrado/:idParalelo/materias/:idMateria/boletin')
  @Roles(NombreRol.DOCENTE)
  boletinMateria(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('idGrado', IdPipe) idGrado: number,
    @Param('idParalelo', IdPipe) idParalelo: number,
    @Param('idMateria', IdPipe) idMateria: number,
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
  ) {
    const g = gestion ?? new Date().getFullYear();
    return this.calificacionService.boletinMateria(
      usuario.idUsuario,
      g,
      idGrado,
      idParalelo,
      idMateria,
      usuario,
    );
  }

  @Get('cursos/:idGrado/:idParalelo/permisos-asistencia')
  @Roles(NombreRol.DOCENTE)
  permisosCurso(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('idGrado', IdPipe) idGrado: number,
    @Param('idParalelo', IdPipe) idParalelo: number,
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
    @Query('fecha', FechaPipe) fecha?: string,
    @Query('desde', FechaPipe) desde?: string,
    @Query('hasta', FechaPipe) hasta?: string,
    @Query('alcance') alcance?: 'todos' | 'vigentes',
  ) {
    return this.panelService.permisosAsistenciaCurso(
      usuario.idUsuario,
      idGrado,
      idParalelo,
      gestion,
      { fecha, desde, hasta, alcance },
    );
  }

  @Get('materias/:idMateria/estudiantes')
  @Roles(NombreRol.DOCENTE)
  estudiantesMateria(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('idMateria', IdPipe) idMateria: number,
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
    @Query('idGrado', new ParseIntPipe({ optional: true })) idGrado?: number,
    @Query('idParalelo', new ParseIntPipe({ optional: true }))
    idParalelo?: number,
  ) {
    return this.panelService.estudiantesPorMateria(
      usuario.idUsuario,
      idMateria,
      gestion,
      idGrado,
      idParalelo,
    );
  }

  @Get('materias/:idMateria/alertas')
  @Roles(NombreRol.DOCENTE)
  alertasMateria(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('idMateria', IdPipe) idMateria: number,
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
    @Query('idGrado', new ParseIntPipe({ optional: true })) idGrado?: number,
    @Query('idParalelo', new ParseIntPipe({ optional: true }))
    idParalelo?: number,
  ) {
    return this.panelService.alertasPorMateria(
      usuario.idUsuario,
      idMateria,
      gestion,
      idGrado,
      idParalelo,
    );
  }

  @Get('inscripciones/:idInscripcion/tutores')
  @Roles(NombreRol.DOCENTE)
  tutoresInscripcion(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('idInscripcion', IdPipe) idInscripcion: number,
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
  ) {
    return this.panelService.tutoresPorInscripcion(
      usuario.idUsuario,
      idInscripcion,
      gestion,
    );
  }

  @Get('notificaciones/mias')
  @Roles(NombreRol.DOCENTE)
  notificaciones(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
  ) {
    return this.panelService.notificacionesMias(usuario, gestion);
  }

  @Get('categorias')
  @Roles(NombreRol.DOCENTE)
  categorias(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
  ) {
    const g = gestion ?? new Date().getFullYear();
    return this.calificacionService.listarCategorias(g);
  }

  @Get('mis-actividades')
  @Roles(NombreRol.DOCENTE)
  listarActividades(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
    @Query('idGrado', new ParseIntPipe({ optional: true })) idGrado?: number,
    @Query('idParalelo', new ParseIntPipe({ optional: true }))
    idParalelo?: number,
    @Query('idMateria', new ParseIntPipe({ optional: true }))
    idMateria?: number,
    @Query('idTrimestre', new ParseIntPipe({ optional: true }))
    idTrimestre?: number,
  ) {
    const g = gestion ?? new Date().getFullYear();
    return this.calificacionService.listarActividades(usuario.idUsuario, g, {
      idGrado,
      idParalelo,
      idMateria,
      idTrimestre,
    });
  }

  @Post('mis-actividades')
  @Roles(NombreRol.DOCENTE)
  crearActividad(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Body() dto: CrearActividadDto,
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
  ) {
    const g = gestion ?? new Date().getFullYear();
    return this.calificacionService.crearActividad(usuario.idUsuario, g, dto);
  }

  @Patch('mis-actividades/:id')
  @Roles(NombreRol.DOCENTE)
  actualizarActividad(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarActividadDto,
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
  ) {
    const g = gestion ?? new Date().getFullYear();
    return this.calificacionService.actualizarActividad(
      usuario.idUsuario,
      g,
      id,
      dto,
    );
  }

  @Delete('mis-actividades/:id')
  @Roles(NombreRol.DOCENTE)
  eliminarActividad(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('id', IdPipe) id: number,
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
  ) {
    const g = gestion ?? new Date().getFullYear();
    return this.calificacionService.eliminarActividad(usuario.idUsuario, g, id);
  }

  @Get('actividades/:id/evaluaciones')
  @Roles(NombreRol.DOCENTE)
  matrizEvaluaciones(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('id', IdPipe) id: number,
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
  ) {
    const g = gestion ?? new Date().getFullYear();
    return this.calificacionService.matrizEvaluaciones(
      usuario.idUsuario,
      g,
      id,
    );
  }

  @Post('evaluaciones')
  @Roles(NombreRol.DOCENTE)
  crearEvaluacion(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Body() dto: CrearEvaluacionDto,
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
  ) {
    const g = gestion ?? new Date().getFullYear();
    return this.calificacionService.crearEvaluacion(usuario.idUsuario, g, dto);
  }

  @Post('evaluaciones/lote')
  @Roles(NombreRol.DOCENTE)
  evaluacionLote(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Body() dto: CrearEvaluacionLoteDto,
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
  ) {
    const g = gestion ?? new Date().getFullYear();
    return this.calificacionService.crearEvaluacionLote(
      usuario.idUsuario,
      g,
      dto,
    );
  }

  @Patch('evaluaciones/:id')
  @Roles(NombreRol.DOCENTE)
  actualizarEvaluacion(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarEvaluacionDto,
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
  ) {
    const g = gestion ?? new Date().getFullYear();
    return this.calificacionService.actualizarEvaluacion(
      usuario.idUsuario,
      g,
      id,
      dto,
    );
  }

  @Get('consolidado-notas')
  @Roles(NombreRol.DOCENTE)
  consolidado(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
    @Query('idGrado', new ParseIntPipe({ optional: true })) idGrado?: number,
    @Query('idParalelo', new ParseIntPipe({ optional: true }))
    idParalelo?: number,
    @Query('idMateria', new ParseIntPipe({ optional: true }))
    idMateria?: number,
    @Query('idTrimestre', new ParseIntPipe({ optional: true }))
    idTrimestre?: number,
  ) {
    const g = gestion ?? new Date().getFullYear();
    if (
      idGrado == null ||
      idParalelo == null ||
      idMateria == null ||
      idTrimestre == null
    ) {
      return { error: 'Faltan parámetros de curso/materia/trimestre' };
    }
    return this.calificacionService.consolidadoNotas(
      usuario.idUsuario,
      g,
      idGrado,
      idParalelo,
      idMateria,
      idTrimestre,
    );
  }

  @Get('asesoria/:idGrado/:idParalelo/panorama')
  @Roles(NombreRol.DOCENTE)
  panoramaAsesoria(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('idGrado', IdPipe) idGrado: number,
    @Param('idParalelo', IdPipe) idParalelo: number,
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
  ) {
    return this.asesoriaService.panoramaCurso(
      usuario.idUsuario,
      idGrado,
      idParalelo,
      gestion,
    );
  }

  @Get('asesoria/:idGrado/:idParalelo/seguimiento-riesgo')
  @Roles(NombreRol.DOCENTE)
  seguimientoRiesgo(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('idGrado', IdPipe) idGrado: number,
    @Param('idParalelo', IdPipe) idParalelo: number,
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
  ) {
    return this.asesoriaService.seguimientoRiesgo(
      usuario.idUsuario,
      idGrado,
      idParalelo,
      gestion,
    );
  }

  @Get('asesoria/:idGrado/:idParalelo/consejo')
  @Roles(NombreRol.DOCENTE)
  consejoAsesor(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('idGrado', IdPipe) idGrado: number,
    @Param('idParalelo', IdPipe) idParalelo: number,
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
  ) {
    return this.asesoriaService.consejoAsesor(
      usuario.idUsuario,
      idGrado,
      idParalelo,
      gestion,
    );
  }

  @Get('consejo')
  @Roles(NombreRol.DOCENTE)
  consejoMaterias(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Query('gestion', new ParseIntPipe({ optional: true })) gestion?: number,
  ) {
    return this.asesoriaService.consejoMaterias(usuario.idUsuario, gestion);
  }

  @Get(':id')
  @Roles(NombreRol.ADMINISTRADOR)
  obtener(@Param('id', IdPipe) id: number) {
    return this.docenteService.obtener(id);
  }

  @Patch(':id')
  @Roles(NombreRol.ADMINISTRADOR)
  actualizar(
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarDocenteDto,
  ) {
    return this.docenteService.actualizar(id, dto);
  }
}
