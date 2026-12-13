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
import {
  ActualizarEvaluacionDto,
  CrearEvaluacionDto,
} from './dto/evaluacion.dto';
import { EvaluacionService } from './evaluacion.service';

@Controller('evaluacion')
@Roles(NombreRol.ADMINISTRADOR)
export class EvaluacionController {
  constructor(private readonly evaluacionService: EvaluacionService) {}

  @Post()
  crear(@Body() dto: CrearEvaluacionDto) {
    return this.evaluacionService.crear(dto);
  }

  @Get()
  listar() {
    return this.evaluacionService.listar();
  }

  @Get('inscripcion/:idInscripcion')
  listarPorInscripcion(
    @Param('idInscripcion', IdPipe) idInscripcion: number,
  ) {
    return this.evaluacionService.listarPorInscripcion(idInscripcion);
  }

  @Get('actividad/:idActividad')
  listarPorActividad(@Param('idActividad', IdPipe) idActividad: number) {
    return this.evaluacionService.listarPorActividad(idActividad);
  }

  @Get(':id')
  obtener(@Param('id', IdPipe) id: number) {
    return this.evaluacionService.obtener(id);
  }

  @Patch(':id')
  actualizar(
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarEvaluacionDto,
  ) {
    return this.evaluacionService.actualizar(id, dto);
  }

  @Delete(':id')
  eliminar(@Param('id', IdPipe) id: number) {
    return this.evaluacionService.eliminar(id);
  }
}