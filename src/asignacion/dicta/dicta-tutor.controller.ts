import { Controller, Get, Header, Param, UseGuards } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { IdPipe } from '../../common/pipes/id.pipe';
import { TutorSupervisaGuard } from '../../usuario/supervisa/guards/tutor-supervisa.guard';
import { DictaService } from './dicta.service';

@Controller('dicta')
export class DictaTutorController {
  constructor(private readonly dictaService: DictaService) {}

  @Get('tutor/estudiantes/:idEstudiante')
  @Roles(NombreRol.TUTOR)
  @UseGuards(TutorSupervisaGuard)
  @Header('Cache-Control', 'no-store')
  horarioEstudiante(@Param('idEstudiante', IdPipe) idEstudiante: number) {
    return this.dictaService.horarioTutorPorEstudiante(idEstudiante);
  }
}
