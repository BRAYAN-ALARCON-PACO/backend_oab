import {
  Controller,
  Get,
  Header,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { IdPipe } from '../../common/pipes/id.pipe';
import { TutorSupervisaGuard } from '../../usuario/supervisa/guards/tutor-supervisa.guard';
import { AsistenciaService } from './asistencia.service';
import { EstadoAsistencia } from './enums/estado-asistencia.enum';

@Controller('asistencia')
export class AsistenciaTutorController {
  constructor(private readonly asistenciaService: AsistenciaService) {}

  @Get('tutor/estudiantes/:idEstudiante')
  @Roles(NombreRol.TUTOR)
  @UseGuards(TutorSupervisaGuard)
  @Header('Cache-Control', 'no-store')
  listarEstudiante(
    @Param('idEstudiante', IdPipe) idEstudiante: number,
    @Query('mes') mes?: string,
    @Query('estado') estado?: EstadoAsistencia,
  ) {
    return this.asistenciaService.asistenciaTutorPorEstudiante(
      idEstudiante,
      mes,
      estado,
    );
  }
}
