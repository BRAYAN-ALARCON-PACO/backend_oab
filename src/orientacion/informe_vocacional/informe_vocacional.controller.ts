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
import {
  ActualizarInformeVocacionalDto,
  CrearInformeVocacionalDto,
} from './dto/informe-vocacional.dto';
import { InformeVocacionalService } from './informe_vocacional.service';

@Controller('informe-vocacional')
export class InformeVocacionalController {
  constructor(
    private readonly informeVocacionalService: InformeVocacionalService,
  ) {}

  @Post()
  @Roles(NombreRol.ADMINISTRADOR)
  crear(
    @Body() dto: CrearInformeVocacionalDto,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.informeVocacionalService.crear(dto, usuario);
  }

  @Get()
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.ESTUDIANTE,
    NombreRol.TUTOR,
  )
  listar(@CurrentUser() usuario: UsuarioAutenticado) {
    return this.informeVocacionalService.listar(usuario);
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
    return this.informeVocacionalService.listarPorEstudiante(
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
    return this.informeVocacionalService.obtener(id, usuario);
  }

  @Patch(':id')
  @Roles(NombreRol.ADMINISTRADOR)
  actualizar(
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarInformeVocacionalDto,
    @CurrentUser() usuario: UsuarioAutenticado,
  ) {
    return this.informeVocacionalService.actualizar(id, dto, usuario);
  }

  @Delete(':id')
  @Roles(NombreRol.ADMINISTRADOR)
  eliminar(@Param('id', IdPipe) id: number) {
    return this.informeVocacionalService.eliminar(id);
  }
}
