import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { IdPipe } from '../../common/pipes/id.pipe';
import { ActualizarTutorDto, CrearTutorDto } from './dto/tutor.dto';
import { TutorService } from './tutor.service';

@Controller('tutor')
export class TutorController {
  constructor(private readonly tutorService: TutorService) {}

  @Post()
  @Roles(NombreRol.ADMINISTRADOR)
  crear(@Body() dto: CrearTutorDto) {
    return this.tutorService.crear(dto);
  }

  @Get()
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  listar() {
    return this.tutorService.listar();
  }

  @Get(':id')
  @Roles(NombreRol.ADMINISTRADOR, NombreRol.DOCENTE)
  obtener(@Param('id', IdPipe) id: number) {
    return this.tutorService.obtener(id);
  }

  @Patch(':id')
  @Roles(NombreRol.ADMINISTRADOR)
  actualizar(@Param('id', IdPipe) id: number, @Body() dto: ActualizarTutorDto) {
    return this.tutorService.actualizar(id, dto);
  }
}
