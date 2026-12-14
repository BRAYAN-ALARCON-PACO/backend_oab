import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { IdPipe } from '../../common/pipes/id.pipe';
import { ActualizarDiaDto, CrearDiaDto } from './dto/dia.dto';
import { DiaService } from './dia.service';

@Controller('dia')
@Roles(NombreRol.ADMINISTRADOR)
export class DiaController {
  constructor(private readonly diaService: DiaService) {}

  @Post()
  crear(@Body() dto: CrearDiaDto) {
    return this.diaService.crear(dto);
  }

  @Get()
  listar() {
    return this.diaService.listar();
  }

  @Get(':id')
  obtener(@Param('id', IdPipe) id: number) {
    return this.diaService.obtener(id);
  }

  @Patch(':id')
  actualizar(@Param('id', IdPipe) id: number, @Body() dto: ActualizarDiaDto) {
    return this.diaService.actualizar(id, dto);
  }
}
