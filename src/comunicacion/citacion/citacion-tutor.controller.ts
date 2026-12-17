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
import { CitacionService } from './citacion.service';
import { EstadoCitacion } from './enums/estado-citacion.enum';

@Controller('citacion')
export class CitacionTutorController {
  constructor(private readonly citacionService: CitacionService) {}

  @Get('tutor/estudiantes/:idEstudiante')
  @Roles(NombreRol.TUTOR)
  @UseGuards(TutorSupervisaGuard)
  @Header('Cache-Control', 'no-store')
  listarEstudiante(
    @Param('idEstudiante', IdPipe) idEstudiante: number,
    @Query('estado') estado?: EstadoCitacion,
  ) {
    return this.citacionService.citacionesTutorPorEstudiante(
      idEstudiante,
      estado,
    );
  }
}
