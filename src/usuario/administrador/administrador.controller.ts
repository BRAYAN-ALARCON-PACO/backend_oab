import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { IdPipe } from '../../common/pipes/id.pipe';
import { AdministradorService } from './administrador.service';
import {
  ActualizarAdministradorDto,
  CrearAdministradorDto,
} from './dto/administrador.dto';

@Controller('administrador')
@Roles(NombreRol.ADMINISTRADOR)
export class AdministradorController {
  constructor(private readonly administradorService: AdministradorService) {}

  @Post()
  crear(@Body() dto: CrearAdministradorDto) {
    return this.administradorService.crear(dto);
  }

  @Get()
  listar() {
    return this.administradorService.listar();
  }

  @Get(':id')
  obtener(@Param('id', IdPipe) id: number) {
    return this.administradorService.obtener(id);
  }

  @Patch(':id')
  actualizar(
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarAdministradorDto,
  ) {
    return this.administradorService.actualizar(id, dto);
  }
}
