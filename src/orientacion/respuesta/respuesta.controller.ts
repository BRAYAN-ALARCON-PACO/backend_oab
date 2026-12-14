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
import { ActualizarRespuestaDto, CrearRespuestaDto } from './dto/respuesta.dto';
import { RespuestaService } from './respuesta.service';

@Controller('respuesta')
export class RespuestaController {
  constructor(private readonly respuestaService: RespuestaService) {}

  @Post()
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.ESTUDIANTE)
  crear(
    @Body() dto: CrearRespuestaDto,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.respuestaService.crear(dto, usuario);
  }

  @Get()
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.ESTUDIANTE,
    NombreRol.TUTOR,
  )
  listar(@CurrentUser() usuario: UsuarioAutenticado) {
    return this.respuestaService.listar(usuario);
  }

  @Get('pregunta/:idPregunta')
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.ESTUDIANTE,
    NombreRol.TUTOR,
  )
  listarPorPregunta(
    @Param('idPregunta', IdPipe) idPregunta: number,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.respuestaService.listarPorPregunta(idPregunta, usuario);
  }

  @Get('estudiante/:idUsuarioEstudiante')
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.ESTUDIANTE,
    NombreRol.TUTOR,
  )
  listarPorEstudiante(
    @Param('idUsuarioEstudiante', IdPipe) idUsuarioEstudiante: number,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.respuestaService.listarPorEstudiante(
      idUsuarioEstudiante,
      usuario,
    );
  }

  @Get(':id')
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.ESTUDIANTE,
    NombreRol.TUTOR,
  )
  obtener(
    @Param('id', IdPipe) id: number,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.respuestaService.obtener(id, usuario);
  }

  @Patch(':id')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.ESTUDIANTE)
  actualizar(
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarRespuestaDto,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.respuestaService.actualizar(id, dto, usuario);
  }

  @Delete(':id')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.ESTUDIANTE)
  eliminar(
    @Param('id', IdPipe) id: number,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.respuestaService.eliminar(id, usuario);
  }
}
