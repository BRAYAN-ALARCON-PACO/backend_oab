import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { IdPipe } from '../../common/pipes/id.pipe';
import { ActualizarCategoriaDto, CrearCategoriaDto } from './dto/categoria.dto';
import { CategoriaService } from './categoria.service';

@Controller('categoria')
@Roles(NombreRol.ADMINISTRADOR)
export class CategoriaController {
  constructor(private readonly categoriaService: CategoriaService) {}

  @Post()
  crear(@Body() dto: CrearCategoriaDto) {
    return this.categoriaService.crear(dto);
  }

  @Get()
  listar() {
    return this.categoriaService.listar();
  }

  @Get(':id')
  obtener(@Param('id', IdPipe) id: number) {
    return this.categoriaService.obtener(id);
  }

  @Patch(':id')
  actualizar(
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarCategoriaDto,
  ) {
    return this.categoriaService.actualizar(id, dto);
  }

  @Delete(':id')
  eliminar(@Param('id', IdPipe) id: number) {
    return this.categoriaService.eliminar(id);
  }
}
