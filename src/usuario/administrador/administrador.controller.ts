import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import type { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { IdPipe } from '../../common/pipes/id.pipe';
import { AdministradorService } from './administrador.service';
import {
  ActualizarAdministradorDto,
  CrearAdministradorDto,
} from './dto/administrador.dto';

@Controller('administrador')
@Roles(NombreRol.ADMINISTRADOR)
export class AdministradorController {
  constructor(private readonly administradorService: AdministradorService) {}

  @Post()
  crear(
    @Body() dto: CrearAdministradorDto,
    @CurrentUser() actor: UsuarioAutenticado,
  ) {
    return this.administradorService.crear(dto, actor);
  }

  @Get()
  listar() {
    return this.administradorService.listar();
  }

  @Get(':id')
  obtener(@Param('id', IdPipe) id: number) {
    return this.administradorService.obtener(id);
  }

  @Patch(':id')
  actualizar(
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarAdministradorDto,
    @CurrentUser() actor: UsuarioAutenticado,
  ) {
    return this.administradorService.actualizar(id, dto, actor);
  }
}
