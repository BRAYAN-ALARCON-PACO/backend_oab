import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { IdPipe } from '../../common/pipes/id.pipe';
import { ActualizarPreguntaDto, CrearPreguntaDto } from './dto/pregunta.dto';
import { PreguntaService } from './pregunta.service';

@Controller('pregunta')
export class PreguntaController {
  constructor(private readonly preguntaService: PreguntaService) {}

  @Post()
  @Roles(NombreRol.ADMINISTRADOR)
  crear(@Body() dto: CrearPreguntaDto) {
    return this.preguntaService.crear(dto);
  }

  @Get()
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.ESTUDIANTE,
    NombreRol.TUTOR,
  )
  listar() {
    return this.preguntaService.listar();
  }

  @Get('dimension/:idDimension')
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.ESTUDIANTE,
    NombreRol.TUTOR,
  )
  listarPorDimension(@Param('idDimension', IdPipe) idDimension: number) {
    return this.preguntaService.listarPorDimension(idDimension);
  }

  @Get(':id')
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.ESTUDIANTE,
    NombreRol.TUTOR,
  )
  obtener(@Param('id', IdPipe) id: number) {
    return this.preguntaService.obtener(id);
  }

  @Patch(':id')
  @Roles(NombreRol.ADMINISTRADOR)
  actualizar(
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarPreguntaDto,
  ) {
    return this.preguntaService.actualizar(id, dto);
  }

  @Delete(':id')
  @Roles(NombreRol.ADMINISTRADOR)
  eliminar(@Param('id', IdPipe) id: number) {
    return this.preguntaService.eliminar(id);
  }
}
