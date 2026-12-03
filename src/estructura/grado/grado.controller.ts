import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { IdPipe } from '../../common/pipes/id.pipe';
import { ActualizarGradoDto, CrearGradoDto } from './dto/grado.dto';
import { GradoService } from './grado.service';

@Controller('grado')
@Roles(NombreRol.ADMINISTRADOR)
export class GradoController {
  constructor(private readonly gradoService: GradoService) {}

  @Post()
  crear(@Body() dto: CrearGradoDto) {
    return this.gradoService.crear(dto);
  }

  @Get()
  listar() {
    return this.gradoService.listar();
  }

  @Get('nivel/:idNivel')
  listarPorNivel(@Param('idNivel', IdPipe) idNivel: number) {
    return this.gradoService.listarPorNivel(idNivel);
  }

  @Get(':id')
  obtener(@Param('id', IdPipe) id: number) {
    return this.gradoService.obtener(id);
  }

  @Patch(':id')
  actualizar(
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarGradoDto,
  ) {
    return this.gradoService.actualizar(id, dto);
  }
}