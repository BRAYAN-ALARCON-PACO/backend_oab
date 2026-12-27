import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { NombreRol } from '../common/enums/nombre-rol.enum';
import type { UsuarioAutenticado } from '../common/interfaces/usuario-autenticado.interface';
import { IdPipe } from '../common/pipes/id.pipe';
import {
  ActualizarEstadoUsuarioDto,
  ActualizarUsuarioDto,
} from './dto/usuario.dto';
import { AuthService } from '../auth/auth.service';
import { UsuarioBuscarService } from './usuario-buscar.service';
import { UsuarioService } from './usuario.service';

@Controller('usuario')
export class UsuarioController {
  constructor(
    private readonly usuarioService: UsuarioService,
    private readonly authService: AuthService,
    private readonly usuarioBuscarService: UsuarioBuscarService,
  ) {}

  @Get()
  @Roles(NombreRol.ADMINISTRADOR)
  listar() {
    return this.usuarioService.listar();
  }

  @Get('buscar')
  @Roles(NombreRol.ADMINISTRADOR)
  buscar(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Query('q') q?: string,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
  ) {
    const termino = (q ?? '').trim();
    if (termino.length < 2) {
      throw new BadRequestException('q debe tener al menos 2 caracteres');
    }
    const limite = Math.min(10, Math.max(1, limit ?? 8));
    return this.usuarioBuscarService.buscar(usuario.idUsuario, termino, limite);
  }

  @Get(':id')
  @Roles(NombreRol.ADMINISTRADOR)
  obtener(@Param('id', IdPipe) id: number) {
    return this.usuarioService.obtener(id);
  }

  @Patch(':id/estado')
  @Roles(NombreRol.ADMINISTRADOR)
  async actualizarEstado(
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarEstadoUsuarioDto,
    @CurrentUser() actor: UsuarioAutenticado,
  ) {
    const usuario = await this.usuarioService.actualizarEstado(
      id,
      dto.estado,
      actor,
    );
    if (!dto.estado) {
      await this.authService.revocarSesionesDelUsuario(id);
    }
    return usuario;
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
  async resetearPassword(
    @Param('id', IdPipe) id: number,
    @CurrentUser() actor: UsuarioAutenticado,
  ) {
    const result = await this.usuarioService.resetearPassword(id, actor);
    await this.authService.revocarSesionesDelUsuario(id);
    return result;
  }
}
