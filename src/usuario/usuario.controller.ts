import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { Roles } from '../common/decorators/roles.decorator';
import { NombreRol } from '../common/enums/nombre-rol.enum';
import { IdPipe } from '../common/pipes/id.pipe';
import { ActualizarUsuarioDto } from './dto/usuario.dto';
import { UsuarioService } from './usuario.service';

@Controller('usuario')
export class UsuarioController {
  constructor(private readonly usuarioService: UsuarioService) {}

  @Get()
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  listar() {
    return this.usuarioService.listar();
  }

  @Get(':id')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  obtener(@Param('id', IdPipe) id: number) {
    return this.usuarioService.obtener(id);
  }

  @Patch(':id')
  @Roles(NombreRol.ADMINISTRADOR)
  actualizar(
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarUsuarioDto,
  ) {
    return this.usuarioService.actualizar(id, dto);
  }

  @Post(':id/reset-password')
  @HttpCode(HttpStatus.OK)
  @Roles(NombreRol.ADMINISTRADOR)
  resetearPassword(@Param('id', IdPipe) id: number) {
    return this.usuarioService.resetearPassword(id);
  }
}
