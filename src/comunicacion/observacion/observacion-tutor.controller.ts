import {
  Controller,
  Get,
  Header,
  Param,
  ParseIntPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { IdPipe } from '../../common/pipes/id.pipe';
import { TutorSupervisaGuard } from '../../usuario/supervisa/guards/tutor-supervisa.guard';
import { TipoObservacion } from './enums/tipo-observacion.enum';
import { ObservacionService } from './observacion.service';

@Controller('observacion')
export class ObservacionTutorController {
  constructor(private readonly observacionService: ObservacionService) {}

  @Get('tutor/estudiantes/:idEstudiante')
  @Roles(NombreRol.TUTOR)
  @UseGuards(TutorSupervisaGuard)
  @Header('Cache-Control', 'no-store')
  listarEstudiante(
    @Param('idEstudiante', IdPipe) idEstudiante: number,
    @Query('tipo') tipo?: TipoObservacion,
    @Query('idMateria', new ParseIntPipe({ optional: true }))
    idMateria?: number,
  ) {
    return this.observacionService.observacionesTutorPorEstudiante(
      idEstudiante,
      tipo,
      idMateria,
    );
  }
}
