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
  ActualizarOtorgaDto,
  ClaveOtorgaDto,
  CrearOtorgaDto,
} from './dto/otorga.dto';
import { OtorgaService } from './otorga.service';

@Controller('otorga')
export class OtorgaController {
  constructor(private readonly otorgaService: OtorgaService) {}

  @Post()
  @Roles(NombreRol.ADMINISTRADOR)
  crear(@Body() dto: CrearOtorgaDto) {
    return this.otorgaService.crear(dto);
  }

  @Get()
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.ESTUDIANTE,
    NombreRol.TUTOR,
  )
  listar() {
    return this.otorgaService.listar();
  }

  @Get('dimension/:idDimension')
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.ESTUDIANTE,
    NombreRol.TUTOR,
  )
  listarPorDimension(@Param('idDimension', IdPipe) idDimension: number) {
    return this.otorgaService.listarPorDimension(idDimension);
  }

  @Get('materia/:idMateria')
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.ESTUDIANTE,
    NombreRol.TUTOR,
  )
  listarPorMateria(@Param('idMateria', IdPipe) idMateria: number) {
    return this.otorgaService.listarPorMateria(idMateria);
  }

  @Get('registro')
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.ESTUDIANTE,
    NombreRol.TUTOR,
  )
  obtener(@Query() clave: ClaveOtorgaDto) {
    return this.otorgaService.obtenerPorClave(clave);
  }

  @Patch('registro')
  @Roles(NombreRol.ADMINISTRADOR)
  actualizar(
    @Query() clave: ClaveOtorgaDto,
    @Body() dto: ActualizarOtorgaDto,
  ) {
    return this.otorgaService.actualizar(clave, dto);
  }

  @Delete('registro')
  @Roles(NombreRol.ADMINISTRADOR)
  eliminar(@Query() clave: ClaveOtorgaDto) {
    return this.otorgaService.eliminar(clave);
  }
}