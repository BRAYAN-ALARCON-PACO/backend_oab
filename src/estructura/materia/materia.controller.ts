import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { IdPipe } from '../../common/pipes/id.pipe';
import { ActualizarMateriaDto, CrearMateriaDto } from './dto/materia.dto';
import { MateriaService } from './materia.service';

@Controller('materia')
@Roles(NombreRol.ADMINISTRADOR)
export class MateriaController {
  constructor(private readonly materiaService: MateriaService) {}

  @Post()
  crear(@Body() dto: CrearMateriaDto) {
    return this.materiaService.crear(dto);
  }

  @Get()
  listar() {
    return this.materiaService.listar();
  }

  @Get(':id')
  obtener(@Param('id', IdPipe) id: number) {
    return this.materiaService.obtener(id);
  }

  @Patch(':id')
  actualizar(
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarMateriaDto,
  ) {
    return this.materiaService.actualizar(id, dto);
  }
}
