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
import { Roles } from '../../common/decorators/roles.decorator';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { IdPipe } from '../../common/pipes/id.pipe';
import {
  ActualizarAsociaDto,
  ClaveAsociaDto,
  CrearAsociaDto,
} from './dto/asocia.dto';
import { AsociaService } from './asocia.service';

@Controller('asocia')
export class AsociaController {
  constructor(private readonly asociaService: AsociaService) {}

  @Post()
  @Roles(NombreRol.ADMINISTRADOR)
  crear(@Body() dto: CrearAsociaDto) {
    return this.asociaService.crear(dto);
  }

  @Get()
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.ESTUDIANTE,
    NombreRol.TUTOR,
  )
  listar() {
    return this.asociaService.listar();
  }

  @Get('dimension/:idDimension')
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.ESTUDIANTE,
    NombreRol.TUTOR,
  )
  listarPorDimension(@Param('idDimension', IdPipe) idDimension: number) {
    return this.asociaService.listarPorDimension(idDimension);
  }

  @Get('carrera/:idCarrera')
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.ESTUDIANTE,
    NombreRol.TUTOR,
  )
  listarPorCarrera(@Param('idCarrera', IdPipe) idCarrera: number) {
    return this.asociaService.listarPorCarrera(idCarrera);
  }

  @Get('registro')
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.ESTUDIANTE,
    NombreRol.TUTOR,
  )
  obtener(@Query() clave: ClaveAsociaDto) {
    return this.asociaService.obtenerPorClave(clave);
  }

  @Patch('registro')
  @Roles(NombreRol.ADMINISTRADOR)
  actualizar(
    @Query() clave: ClaveAsociaDto,
    @Body() dto: ActualizarAsociaDto,
  ) {
    return this.asociaService.actualizar(clave, dto);
  }

  @Delete('registro')
  @Roles(NombreRol.ADMINISTRADOR)
  eliminar(@Query() clave: ClaveAsociaDto) {
    return this.asociaService.eliminar(clave);
  }
}