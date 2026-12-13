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
import { ApoyaService } from './apoya.service';
import {
  ActualizarApoyaDto,
  ClaveApoyaDto,
  CrearApoyaDto,
} from './dto/apoya.dto';

@Controller('apoya')
export class ApoyaController {
  constructor(private readonly apoyaService: ApoyaService) {}

  @Post()
  @Roles(NombreRol.ADMINISTRADOR)
  crear(@Body() dto: CrearApoyaDto) {
    return this.apoyaService.crear(dto);
  }

  @Get()
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.ESTUDIANTE,
    NombreRol.TUTOR,
  )
  listar() {
    return this.apoyaService.listar();
  }

  @Get('hexaco/:idDimensionHexaco')
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.ESTUDIANTE,
    NombreRol.TUTOR,
  )
  listarPorDimensionHexaco(
    @Param('idDimensionHexaco', IdPipe) idDimensionHexaco: number,
  ) {
    return this.apoyaService.listarPorDimensionHexaco(idDimensionHexaco);
  }

  @Get('riasec/:idDimensionRiasec')
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.ESTUDIANTE,
    NombreRol.TUTOR,
  )
  listarPorDimensionRiasec(
    @Param('idDimensionRiasec', IdPipe) idDimensionRiasec: number,
  ) {
    return this.apoyaService.listarPorDimensionRiasec(idDimensionRiasec);
  }

  @Get('registro')
  @Roles(
    NombreRol.ADMINISTRADOR,
    NombreRol.DOCENTE,
    NombreRol.ESTUDIANTE,
    NombreRol.TUTOR,
  )
  obtener(@Query() clave: ClaveApoyaDto) {
    return this.apoyaService.obtenerPorClave(clave);
  }

  @Patch('registro')
  @Roles(NombreRol.ADMINISTRADOR)
  actualizar(
    @Query() clave: ClaveApoyaDto,
    @Body() dto: ActualizarApoyaDto,
  ) {
    return this.apoyaService.actualizar(clave, dto);
  }

  @Delete('registro')
  @Roles(NombreRol.ADMINISTRADOR)
  eliminar(@Query() clave: ClaveApoyaDto) {
    return this.apoyaService.eliminar(clave);
  }
}