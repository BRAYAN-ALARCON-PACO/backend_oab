import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import type { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import { FechaPipe } from '../../common/pipes/fecha.pipe';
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

  @Public()
  @Get()
  listar(@Query('fecha', new FechaPipe()) fecha?: string) {
    if (fecha) {
      return this.anuncioService.listarPorFecha(fecha);
    }
    return this.anuncioService.listar();
  }

  @Get('nivel/:idNivel')
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.TUTOR,
    NombreRol.ESTUDIANTE,
  )
  listarPorNivel(@Param('idNivel', IdPipe) idNivel: number) {
    return this.anuncioService.listarPorNivel(idNivel);
  }

  @Get(':id')
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.TUTOR,
    NombreRol.ESTUDIANTE,
  )
  obtener(@Param('id', IdPipe) id: number) {
    return this.anuncioService.obtener(id);
  }

  @Patch(':id')
  @Roles(NombreRol.ADMINISTRADOR)
  actualizar(
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarAnuncioDto,
  ) {
    return this.anuncioService.actualizar(id, dto);
  }

  @Delete(':id')
  @Roles(NombreRol.ADMINISTRADOR)
  eliminar(@Param('id', IdPipe) id: number) {
    return this.anuncioService.eliminar(id);
  }
}
