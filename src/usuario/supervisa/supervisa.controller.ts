import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import type { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import { IdPipe } from '../../common/pipes/id.pipe';
import { ActualizarSupervisaDto, CrearSupervisaDto } from './dto/supervisa.dto';
import { TutorSupervisaGuard } from './guards/tutor-supervisa.guard';
import { SupervisaService } from './supervisa.service';
import { SupervisaTutorDashboardService } from './supervisa-tutor-dashboard.service';

@Controller('supervisa')
export class SupervisaController {
  constructor(
    private readonly supervisaService: SupervisaService,
    private readonly supervisaTutorDashboardService: SupervisaTutorDashboardService,
  ) {}

  @Post()
  @Roles(NombreRol.ADMINISTRADOR)
  crear(@Body() dto: CrearSupervisaDto) {
    return this.supervisaService.crear(dto);
  }

  @Get()
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  listar() {
    return this.supervisaService.listar();
  }

  @Get('mis-estudiantes')
  @Roles(NombreRol.TUTOR)
  @Header('Cache-Control', 'no-store')
  misEstudiantes(@CurrentUser() usuario: UsuarioAutenticado) {
    return this.supervisaService.estudiantesDeTutor(usuario.idUsuario);
  }

  @Get('mis-estudiantes/panel-inicio')
  @Roles(NombreRol.TUTOR)
  @Header('Cache-Control', 'no-store')
  panelInicioTutor(@CurrentUser() usuario: UsuarioAutenticado) {
    return this.supervisaTutorDashboardService.panelInicioTutor(
      usuario.idUsuario,
    );
  }

  @Get('estudiantes/:idEstudiante/resumen')
  @Roles(NombreRol.TUTOR)
  @UseGuards(TutorSupervisaGuard)
  @Header('Cache-Control', 'no-store')
  resumenEstudiante(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('idEstudiante', IdPipe) idEstudiante: number,
  ) {
    return this.supervisaTutorDashboardService.resumenDashboard(
      usuario.idUsuario,
      idEstudiante,
    );
  }

  @Get('estudiantes/:idEstudiante')
  @Roles(NombreRol.TUTOR)
  @UseGuards(TutorSupervisaGuard)
  @Header('Cache-Control', 'no-store')
  estudianteSupervisado(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('idEstudiante', IdPipe) idEstudiante: number,
  ) {
    return this.supervisaService.estudianteDeTutor(
      usuario.idUsuario,
      idEstudiante,
    );
  }

  @Get('estudiante/:idEstudiante')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  listarPorEstudiante(@Param('idEstudiante', IdPipe) idEstudiante: number) {
    return this.supervisaService.listarPorEstudiante(idEstudiante);
  }

  @Get('tutor/:idTutor')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  listarPorTutor(@Param('idTutor', IdPipe) idTutor: number) {
    return this.supervisaService.listarPorTutor(idTutor);
  }

  @Get('estudiante/:idEstudiante/tutor/:idTutor')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  obtener(
    @Param('idEstudiante', IdPipe) idEstudiante: number,
    @Param('idTutor', IdPipe) idTutor: number,
  ) {
    return this.supervisaService.obtener(idEstudiante, idTutor);
  }

  @Patch('estudiante/:idEstudiante/tutor/:idTutor')
  @Roles(NombreRol.ADMINISTRADOR)
  actualizar(
    @Param('idEstudiante', IdPipe) idEstudiante: number,
    @Param('idTutor', IdPipe) idTutor: number,
    @Body() dto: ActualizarSupervisaDto,
  ) {
    return this.supervisaService.actualizar(idEstudiante, idTutor, dto);
  }

  @Delete('estudiante/:idEstudiante/tutor/:idTutor')
  @Roles(NombreRol.ADMINISTRADOR)
  eliminar(
    @Param('idEstudiante', IdPipe) idEstudiante: number,
    @Param('idTutor', IdPipe) idTutor: number,
  ) {
    return this.supervisaService.eliminar(idEstudiante, idTutor);
  }
}
