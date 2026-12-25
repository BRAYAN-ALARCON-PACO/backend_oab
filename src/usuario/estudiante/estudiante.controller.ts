import {
  Body,
  Controller,
  Get,
  Header,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { DictaService } from '../../asignacion/dicta/dicta.service';
import { ComunicadoService } from '../../aviso/comunicado/comunicado.service';
import { EvaluacionService } from '../../calificacion/evaluacion/evaluacion.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import type { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import { IdPipe } from '../../common/pipes/id.pipe';
import { AlertaService } from '../../comunicacion/alerta/alerta.service';
import { AsistenciaService } from '../../comunicacion/asistencia/asistencia.service';
import { EstadoAsistencia } from '../../comunicacion/asistencia/enums/estado-asistencia.enum';
import { CitacionService } from '../../comunicacion/citacion/citacion.service';
import { EstadoCitacion } from '../../comunicacion/citacion/enums/estado-citacion.enum';
import { ObservacionService } from '../../comunicacion/observacion/observacion.service';
import { TipoObservacion } from '../../comunicacion/observacion/enums/tipo-observacion.enum';
import { SupervisaTutorDashboardService } from '../supervisa/supervisa-tutor-dashboard.service';
import { GuardarRespuestasOrientacionDto } from '../../orientacion/dto/orientacion-estudiante.dto';
import { InformeVocacionalService } from '../../orientacion/informe_vocacional/informe_vocacional.service';
import { OrientacionEstudianteService } from '../../orientacion/orientacion-estudiante.service';
import { EstudianteService } from './estudiante.service';
import {
  ActualizarEstudianteDto,
  CrearEstudianteDto,
} from './dto/estudiante.dto';

@Controller('estudiante')
export class EstudianteController {
  constructor(
    private readonly estudianteService: EstudianteService,
    private readonly estudianteDashboardService: SupervisaTutorDashboardService,
    private readonly evaluacionService: EvaluacionService,
    private readonly dictaService: DictaService,
    private readonly asistenciaService: AsistenciaService,
    private readonly observacionService: ObservacionService,
    private readonly citacionService: CitacionService,
    private readonly comunicadoService: ComunicadoService,
    private readonly alertaService: AlertaService,
    private readonly orientacionEstudianteService: OrientacionEstudianteService,
    private readonly informeVocacionalService: InformeVocacionalService,
  ) {}

  @Post()
  @Roles(NombreRol.ADMINISTRADOR)
  crear(@Body() dto: CrearEstudianteDto) {
    return this.estudianteService.crear(dto);
  }

  @Get()
  @Roles(NombreRol.ADMINISTRADOR)
  listar() {
    return this.estudianteService.listar();
  }

  @Get('mi-resumen')
  @Roles(NombreRol.ESTUDIANTE)
  @Header('Cache-Control', 'no-store')
  miResumen(@CurrentUser() usuario: UsuarioAutenticado) {
    return this.estudianteDashboardService.resumenParaEstudiante(
      usuario.idUsuario,
    );
  }

  @Get('mis-notas')
  @Roles(NombreRol.ESTUDIANTE)
  @Header('Cache-Control', 'no-store')
  misNotas(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Query('idTrimestre', new ParseIntPipe({ optional: true }))
    idTrimestre?: number,
  ) {
    return this.evaluacionService.notasTutorPorEstudiante(
      usuario.idUsuario,
      idTrimestre,
    );
  }

  @Get('mi-asistencia')
  @Roles(NombreRol.ESTUDIANTE)
  @Header('Cache-Control', 'no-store')
  miAsistencia(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Query('mes') mes?: string,
    @Query('estado') estado?: EstadoAsistencia,
  ) {
    return this.asistenciaService.asistenciaTutorPorEstudiante(
      usuario.idUsuario,
      mes,
      estado,
    );
  }

  @Get('mis-observaciones')
  @Roles(NombreRol.ESTUDIANTE)
  @Header('Cache-Control', 'no-store')
  misObservaciones(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Query('tipo') tipo?: TipoObservacion,
    @Query('idMateria', new ParseIntPipe({ optional: true }))
    idMateria?: number,
  ) {
    return this.observacionService.observacionesTutorPorEstudiante(
      usuario.idUsuario,
      tipo,
      idMateria,
    );
  }

  @Get('mis-citaciones')
  @Roles(NombreRol.ESTUDIANTE)
  @Header('Cache-Control', 'no-store')
  misCitaciones(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Query('estado') estado?: EstadoCitacion,
  ) {
    return this.citacionService.citacionesTutorPorEstudiante(
      usuario.idUsuario,
      estado,
    );
  }

  @Get('mis-comunicados')
  @Roles(NombreRol.ESTUDIANTE)
  @Header('Cache-Control', 'no-store')
  misComunicados(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Query('idMateria', new ParseIntPipe({ optional: true }))
    idMateria?: number,
  ) {
    return this.comunicadoService.comunicadosTutorPorEstudiante(
      usuario.idUsuario,
      idMateria,
    );
  }

  @Get('mi-horario')
  @Roles(NombreRol.ESTUDIANTE)
  @Header('Cache-Control', 'no-store')
  miHorario(@CurrentUser() usuario: UsuarioAutenticado) {
    return this.dictaService.horarioTutorPorEstudiante(usuario.idUsuario);
  }

  @Get('mis-alertas')
  @Roles(NombreRol.ESTUDIANTE)
  @Header('Cache-Control', 'no-store')
  misAlertas(@CurrentUser() usuario: UsuarioAutenticado) {
    return this.alertaService.listarPorEstudiante(
      usuario.idUsuario,
      usuario,
    );
  }

  @Get('orientacion/catalogo')
  @Roles(NombreRol.ESTUDIANTE)
  @Header('Cache-Control', 'no-store')
  orientacionCatalogo() {
    return this.orientacionEstudianteService.catalogo();
  }

  @Get('orientacion/mis-respuestas')
  @Roles(NombreRol.ESTUDIANTE)
  @Header('Cache-Control', 'no-store')
  orientacionMisRespuestas(@CurrentUser() usuario: UsuarioAutenticado) {
    return this.orientacionEstudianteService.misRespuestas(usuario.idUsuario);
  }

  @Post('orientacion/respuestas')
  @Roles(NombreRol.ESTUDIANTE)
  orientacionGuardarRespuestas(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Body() dto: GuardarRespuestasOrientacionDto,
  ) {
    return this.orientacionEstudianteService.guardarRespuestas(
      usuario.idUsuario,
      dto,
    );
  }

  @Get('orientacion/resultados')
  @Roles(NombreRol.ESTUDIANTE)
  @Header('Cache-Control', 'no-store')
  orientacionResultados(@CurrentUser() usuario: UsuarioAutenticado) {
    return this.orientacionEstudianteService.resultados(usuario.idUsuario);
  }

  @Get('orientacion/estado')
  @Roles(NombreRol.ESTUDIANTE)
  @Header('Cache-Control', 'no-store')
  orientacionEstado(@CurrentUser() usuario: UsuarioAutenticado) {
    return this.orientacionEstudianteService.estadoOrientacion(usuario.idUsuario);
  }

  @Post('orientacion/finalizar')
  @Roles(NombreRol.ESTUDIANTE)
  orientacionFinalizar(@CurrentUser() usuario: UsuarioAutenticado) {
    return this.orientacionEstudianteService.finalizarTest(usuario.idUsuario);
  }

  @Get('mi-informe-vocacional')
  @Roles(NombreRol.ESTUDIANTE)
  @Header('Cache-Control', 'no-store')
  miInformeVocacional(@CurrentUser() usuario: UsuarioAutenticado) {
    return this.informeVocacionalService.miInformeVocacionalParaEstudiante(
      usuario.idUsuario,
    );
  }

  @Get(':id')
  @Roles(NombreRol.ADMINISTRADOR)
  obtener(@Param('id', IdPipe) id: number) {
    return this.estudianteService.obtener(id);
  }

  @Patch(':id')
  @Roles(NombreRol.ADMINISTRADOR)
  actualizar(
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarEstudianteDto,
  ) {
    return this.estudianteService.actualizar(id, dto);
  }
}