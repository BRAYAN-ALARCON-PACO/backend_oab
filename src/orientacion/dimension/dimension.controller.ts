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
import { DimensionService } from './dimension.service';
import { ActualizarDimensionDto, CrearDimensionDto } from './dto/dimension.dto';

@Controller('dimension')
export class DimensionController {
  constructor(private readonly dimensionService: DimensionService) {}

  @Post()
  @Roles(NombreRol.ADMINISTRADOR)
  crear(@Body() dto: CrearDimensionDto) {
    return this.dimensionService.crear(dto);
  }

  @Get()
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.ESTUDIANTE,
    NombreRol.TUTOR,
  )
  listar() {
    return this.dimensionService.listar();
  }

  @Get('test/:idTest')
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.ESTUDIANTE,
    NombreRol.TUTOR,
  )
  listarPorTest(@Param('idTest', IdPipe) idTest: number) {
    return this.dimensionService.listarPorTest(idTest);
  }

  @Get(':id')
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.ESTUDIANTE,
    NombreRol.TUTOR,
  )
  obtener(@Param('id', IdPipe) id: number) {
    return this.dimensionService.obtener(id);
  }

  @Patch(':id')
  @Roles(NombreRol.ADMINISTRADOR)
  actualizar(
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarDimensionDto,
  ) {
    return this.dimensionService.actualizar(id, dto);
  }

  @Delete(':id')
  @Roles(NombreRol.ADMINISTRADOR)
  eliminar(@Param('id', IdPipe) id: number) {
    return this.dimensionService.eliminar(id);
  }
}
