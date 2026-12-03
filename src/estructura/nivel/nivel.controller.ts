import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { IdPipe } from '../../common/pipes/id.pipe';
import { ActualizarNivelDto, CrearNivelDto } from './dto/nivel.dto';
import { NivelService } from './nivel.service';

@Controller('nivel')
@Roles(NombreRol.ADMINISTRADOR)
export class NivelController {
  constructor(private readonly nivelService: NivelService) {}

  @Post()
  crear(@Body() dto: CrearNivelDto) {
    return this.nivelService.crear(dto);
  }

  @Get()
  listar() {
    return this.nivelService.listar();
  }

  @Get(':id')
  obtener(@Param('id', IdPipe) id: number) {
    return this.nivelService.obtener(id);
  }

  @Patch(':id')
  actualizar(
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarNivelDto,
  ) {
    return this.nivelService.actualizar(id, dto);
  }
}