import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import type { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import { IdPipe } from '../../common/pipes/id.pipe';
import { ActualizarAnuncioDto, CrearAnuncioDto } from './dto/anuncio.dto';
import { AnuncioService } from './anuncio.service';

@Controller('anuncio')
export class AnuncioController {
  constructor(private readonly anuncioService: AnuncioService) {}

  @Post()
  @Roles(NombreRol.ADMINISTRADOR)
  crear(
    @Body() dto: CrearAnuncioDto,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.anuncioService.crear(dto, usuario);
  }

  @Get()
  listar(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Query('periodo') periodo?: 'proximos' | 'pasados',
    @Query('page', new ParseIntPipe({ optional: true })) page?: number,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
  ) {
    return this.anuncioService.listar(usuario, { periodo, page, limit });
  }

  @Get(':id')
  obtener(
    @Param('id', IdPipe) id: number,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.anuncioService.obtener(id, usuario);
  }

  @Patch(':id')
  @Roles(NombreRol.ADMINISTRADOR)
  actualizar(
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarAnuncioDto,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.anuncioService.actualizar(id, dto, usuario);
  }

  @Delete(':id')
  @Roles(NombreRol.ADMINISTRADOR)
  eliminar(
    @Param('id', IdPipe) id: number,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.anuncioService.eliminar(id, usuario);
  }
}
