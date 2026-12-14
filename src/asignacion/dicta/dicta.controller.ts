import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { IdPipe } from '../../common/pipes/id.pipe';
import { ClaveDictaDto, CrearDictaDto } from './dto/dicta.dto';
import { DictaService } from './dicta.service';

@Controller('dicta')
@Roles(NombreRol.ADMINISTRADOR)
export class DictaController {
  constructor(private readonly dictaService: DictaService) {}

  @Post()
  crear(@Body() dto: CrearDictaDto) {
    return this.dictaService.crear(dto);
  }

  @Get()
  listar() {
    return this.dictaService.listar();
  }

  @Get('registro')
  obtener(@Query() clave: ClaveDictaDto) {
    return this.dictaService.obtenerPorClave(clave);
  }

  @Get('docente/:idUsuarioDocente')
  listarPorDocente(
    @Param('idUsuarioDocente', IdPipe) idUsuarioDocente: number,
  ) {
    return this.dictaService.listarPorDocente(idUsuarioDocente);
  }

  @Get('paralelo/:idGrado/:idParalelo')
  listarPorParalelo(
    @Param('idGrado', IdPipe) idGrado: number,
    @Param('idParalelo', IdPipe) idParalelo: number,
  ) {
    return this.dictaService.listarPorParalelo(idGrado, idParalelo);
  }

  @Delete('registro')
  eliminar(@Query() clave: ClaveDictaDto) {
    return this.dictaService.eliminar(clave);
  }
}
