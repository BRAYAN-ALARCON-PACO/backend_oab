import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import type { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import { IdPipe } from '../../common/pipes/id.pipe';
import { ActualizarPermisoDto, CrearPermisoDto } from './dto/permiso.dto';
import { PermisoService } from './permiso.service';

@Controller('permiso')
export class PermisoController {
  constructor(private readonly permisoService: PermisoService) {}

  @Post()
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.TUTOR)
  crear(
    @Body() dto: CrearPermisoDto,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.permisoService.crear(dto, usuario);
  }

  @Get()
  @Roles(NombreRol.ADMINISTRADOR)
  listar() {
    return this.permisoService.listar();
  }

  @Get('tutor/:idTutor')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.TUTOR)
  listarPorTutor(
    @Param('idTutor', IdPipe) idTutor: number,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.permisoService.listarPorTutor(idTutor, usuario);
  }

  @Get(':id')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.TUTOR)
  obtener(
    @Param('id', IdPipe) id: number,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.permisoService.obtener(id, usuario);
  }

  @Patch(':id')
  @Roles(NombreRol.ADMINISTRADOR)
  actualizar(
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarPermisoDto,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.permisoService.actualizar(id, dto, usuario);
  }

  @Delete(':id')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.TUTOR)
  eliminar(
    @Param('id', IdPipe) id: number,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.permisoService.eliminar(id, usuario);
  }
}
