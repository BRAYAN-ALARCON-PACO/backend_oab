import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { IdPipe } from '../../common/pipes/id.pipe';
import { ActualizarSupervisaDto, CrearSupervisaDto } from './dto/supervisa.dto';
import { SupervisaService } from './supervisa.service';

@Controller('supervisa')
export class SupervisaController {
  constructor(private readonly supervisaService: SupervisaService) {}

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

  @Get('estudiante/:idEstudiante')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE, NombreRol.TUTOR)
  listarPorEstudiante(@Param('idEstudiante', IdPipe) idEstudiante: number) {
    return this.supervisaService.listarPorEstudiante(idEstudiante);
  }

  @Get('tutor/:idTutor')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE, NombreRol.TUTOR)
  listarPorTutor(@Param('idTutor', IdPipe) idTutor: number) {
    return this.supervisaService.listarPorTutor(idTutor);
  }

  @Get('estudiante/:idEstudiante/tutor/:idTutor')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE, NombreRol.TUTOR)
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