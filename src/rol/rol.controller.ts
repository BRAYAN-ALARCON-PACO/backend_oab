import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { IdPipe } from '../common/pipes/id.pipe';
import { Roles } from '../common/decorators/roles.decorator';
import { NombreRol } from '../common/enums/nombre-rol.enum';
import { ActualizarRolDto, CrearRolDto } from './dto/rol.dto';
import { RolService } from './rol.service';

@Controller('rol')
@Roles(NombreRol.ADMINISTRADOR)
export class RolController {
  constructor(private readonly rolService: RolService) {}

  @Post()
  crear(@Body() dto: CrearRolDto) {
    return this.rolService.crear(dto);
  }

  @Get()
  listar() {
    return this.rolService.listar();
  }

  @Get(':id')
  obtener(@Param('id', IdPipe) id: number) {
    return this.rolService.obtener(id);
  }

  @Patch(':id')
  actualizar(@Param('id', IdPipe) id: number, @Body() dto: ActualizarRolDto) {
    return this.rolService.actualizar(id, dto);
  }
}
