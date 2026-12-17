import { Controller, Get, Header, Param, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import type { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import { IdPipe } from '../../common/pipes/id.pipe';
import { TutorSupervisaGuard } from '../../usuario/supervisa/guards/tutor-supervisa.guard';
import { PermisoService } from './permiso.service';

@Controller('permiso')
export class PermisoTutorController {
  constructor(private readonly permisoService: PermisoService) {}

  @Get('tutor/estudiantes/:idEstudiante')
  @Roles(NombreRol.TUTOR)
  @UseGuards(TutorSupervisaGuard)
  @Header('Cache-Control', 'no-store')
  listarPorEstudiante(
    @Param('idEstudiante', IdPipe) idEstudiante: number,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.permisoService.permisosTutorPorEstudiante(
      usuario.idUsuario,
      idEstudiante,
    );
  }
}
