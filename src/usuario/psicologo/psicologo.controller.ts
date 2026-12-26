import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { IdPipe } from '../../common/pipes/id.pipe';
import { ActualizarPsicologoDto, CrearPsicologoDto } from './dto/psicologo.dto';
import { PsicologoService } from './psicologo.service';

@Controller('psicologo')
export class PsicologoController {
  constructor(private readonly psicologoService: PsicologoService) {}

  @Post()
  @Roles(NombreRol.ADMINISTRADOR)
  crear(@Body() dto: CrearPsicologoDto) {
    return this.psicologoService.crear(dto);
  }

  @Get()
  @Roles(NombreRol.ADMINISTRADOR)
  listar() {
    return this.psicologoService.listar();
  }

  @Get(':id')
  @Roles(NombreRol.ADMINISTRADOR)
  obtener(@Param('id', IdPipe) id: number) {
    return this.psicologoService.obtener(id);
  }

  @Patch(':id')
  @Roles(NombreRol.ADMINISTRADOR)
  actualizar(
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarPsicologoDto,
  ) {
    return this.psicologoService.actualizar(id, dto);
  }
}
