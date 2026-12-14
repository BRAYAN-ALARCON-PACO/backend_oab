import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { IdPipe } from '../../common/pipes/id.pipe';
import { ActualizarTrimestreDto, CrearTrimestreDto } from './dto/trimestre.dto';
import { TrimestreService } from './trimestre.service';

@Controller('trimestre')
@Roles(NombreRol.ADMINISTRADOR)
export class TrimestreController {
  constructor(private readonly trimestreService: TrimestreService) {}

  @Post()
  crear(@Body() dto: CrearTrimestreDto) {
    return this.trimestreService.crear(dto);
  }

  @Public()
  @Get()
  listar() {
    return this.trimestreService.listar();
  }

  @Get(':id')
  obtener(@Param('id', IdPipe) id: number) {
    return this.trimestreService.obtener(id);
  }

  @Patch(':id')
  actualizar(
    @Param('id', IdPipe) id: number,
    @Body() dto: ActualizarTrimestreDto,
  ) {
    return this.trimestreService.actualizar(id, dto);
  }
}
