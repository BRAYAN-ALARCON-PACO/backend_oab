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
import { EvaluacionService } from './evaluacion.service';

@Controller('evaluacion')
export class EvaluacionTutorController {
  constructor(private readonly evaluacionService: EvaluacionService) {}

  @Get('tutor/estudiantes/:idEstudiante')
  @Roles(NombreRol.TUTOR)
  @UseGuards(TutorSupervisaGuard)
  @Header('Cache-Control', 'no-store')
  notasEstudiante(
    @Param('idEstudiante', IdPipe) idEstudiante: number,
    @Query('idTrimestre', new ParseIntPipe({ optional: true }))
    idTrimestre?: number,
  ) {
    return this.evaluacionService.notasTutorPorEstudiante(
      idEstudiante,
      idTrimestre,
    );
  }
}
