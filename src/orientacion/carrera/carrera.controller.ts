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
import { ActualizarCarreraDto, CrearCarreraDto } from './dto/carrera.dto';
import { CarreraService } from './carrera.service';

@Controller('carrera')
export class CarreraController {
  constructor(private readonly carreraService: CarreraService) {}

  @Post()
  @Roles(NombreRol.ADMINISTRADOR)
  crear(@Body() dto: CrearCarreraDto) {
    return this.carreraService.crear(dto);
  }

  @Get()
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.ESTUDIANTE,
    NombreRol.TUTOR,
  )
  listar() {
    return this.carreraService.listar();
  }

  @Get(':id')
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.ESTUDIANTE,
    NombreRol.TUTOR,
  )
  obtener(@Param('id', IdPipe) id: number) {
    return this.carreraService.obtener(id);
  }

  @Patch(':id')
  @Roles(NombreRol.ADMINISTRADOR)
  actualizar(
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarCarreraDto,
  ) {
    return this.carreraService.actualizar(id, dto);
  }

  @Delete(':id')
  @Roles(NombreRol.ADMINISTRADOR)
  eliminar(@Param('id', IdPipe) id: number) {
    return this.carreraService.eliminar(id);
  }
}
