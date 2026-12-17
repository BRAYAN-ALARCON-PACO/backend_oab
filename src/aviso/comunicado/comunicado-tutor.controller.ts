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
import { ComunicadoService } from './comunicado.service';

@Controller('comunicado')
export class ComunicadoTutorController {
  constructor(private readonly comunicadoService: ComunicadoService) {}

  @Get('tutor/estudiantes/:idEstudiante')
  @Roles(NombreRol.TUTOR)
  @UseGuards(TutorSupervisaGuard)
  @Header('Cache-Control', 'no-store')
  listarEstudiante(
    @Param('idEstudiante', IdPipe) idEstudiante: number,
    @Query('idMateria', new ParseIntPipe({ optional: true }))
    idMateria?: number,
  ) {
    return this.comunicadoService.comunicadosTutorPorEstudiante(
      idEstudiante,
      idMateria,
    );
  }
}
